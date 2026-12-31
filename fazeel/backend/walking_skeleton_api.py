r"""Week 6: Walking Skeleton API (session-cookie auth, upload -> Celery, polling, Stripe test mode).

Routes:
- POST /auth/register         create user + set signed HttpOnly session cookie
- POST /auth/login            verify password + set signed HttpOnly session cookie
- POST /auth/logout           clear session cookie
- GET  /auth/me               return logged-in user (or 401)
- POST /skeleton/tenders      upload PDF/DOCX, create row, enqueue Celery job (.delay)
- GET  /skeleton/tenders      list current user's uploaded tenders
- GET  /skeleton/tenders/{id} poll status + requirement list (outcome + verbatim citation)
- POST /checkout              create Stripe Checkout Session (test mode, £10.00 GBP)
"""

import hashlib
import hmac
import os
import secrets
from collections.abc import Generator
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    FastAPI,
    File,
    HTTPException,
    Request,
    Response,
    UploadFile,
    status,
)
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from fazeel.backend.tasks import process_tender
from fazeel.backend.walking_skeleton_models import (
    SessionLocal,
    UploadedTender,
    User,
    init_skeleton_tables,
)

load_dotenv()

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
SESSION_COOKIE_NAME = "tender_session"
SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days
SESSION_SECRET = os.getenv("SESSION_SECRET", "dev-only-change-me-in-env")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000").rstrip("/")
UPLOAD_DIR = Path(__file__).parent / "uploads"
ALLOWED_EXTENSIONS = {".pdf", ".docx"}

serializer = URLSafeTimedSerializer(SESSION_SECRET, salt="tender-skeleton-session")

router = APIRouter(tags=["Week 6: Walking Skeleton"])


# ---------------------------------------------------------------------------
# DB Dependency & Password / Session Helpers
# ---------------------------------------------------------------------------
def get_skeleton_db() -> Generator[Session, None, None]:
    init_skeleton_tables()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=2**14,
        r=8,
        p=1,
    )
    return f"{salt}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt, expected_hex = stored_hash.split("$", 1)
    except ValueError:
        return False
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=2**14,
        r=8,
        p=1,
    )
    return hmac.compare_digest(derived.hex(), expected_hex)


def set_session_cookie(response: Response, user_id: int) -> None:
    token = serializer.dumps({"user_id": user_id})
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        max_age=SESSION_MAX_AGE_SECONDS,
        httponly=True,
        samesite="lax",
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
    )


def require_login(
    request: Request,
    db: Session = Depends(get_skeleton_db),
) -> User:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in.",
        )

    try:
        data = serializer.loads(token, max_age=SESSION_MAX_AGE_SECONDS)
        user_id = int(data["user_id"])
    except (BadSignature, SignatureExpired, KeyError, TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session. Please log in again.",
        ) from exc

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account not found. Please log in again.",
        )
    return user


def save_upload_to_disk(upload: UploadFile, data: bytes) -> str:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    original = Path(upload.filename or "tender.pdf").name
    suffix = Path(original).suffix.lower()
    target = UPLOAD_DIR / f"{uuid4().hex}{suffix}"
    target.write_bytes(data)
    return str(target.resolve())


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class AuthCredentials(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=6, max_length=255)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    created_at: datetime


class RequirementResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    requirement_text: str
    outcome: str
    citation: str
    confidence: str | None = None
    citation_is_verbatim: bool


class UploadedTenderSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    filename: str
    status: str
    error_message: str | None = None
    created_at: datetime


class UploadedTenderDetail(UploadedTenderSummary):
    requirements: list[RequirementResult] = []


class UploadAcceptedResponse(BaseModel):
    tender_id: int
    status: str


class CheckoutResponse(BaseModel):
    url: str


# ---------------------------------------------------------------------------
# Auth Endpoints
# ---------------------------------------------------------------------------
@router.post("/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: AuthCredentials,
    response: Response,
    db: Session = Depends(get_skeleton_db),
):
    email = payload.email.strip().lower()
    user = User(email=email, password_hash=hash_password(payload.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with that email already exists.",
        )
    db.refresh(user)
    set_session_cookie(response, user.id)
    return user


@router.post("/auth/login", response_model=UserResponse)
def login(
    payload: AuthCredentials,
    response: Response,
    db: Session = Depends(get_skeleton_db),
):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    set_session_cookie(response, user.id)
    return user


@router.post("/auth/logout")
def logout(response: Response):
    response.delete_cookie(key=SESSION_COOKIE_NAME)
    return {"message": "Logged out"}


@router.get("/auth/me", response_model=UserResponse)
def get_me(user: User = Depends(require_login)):
    return user


# ---------------------------------------------------------------------------
# Walking Skeleton Upload & Polling Endpoints (behind login)
# ---------------------------------------------------------------------------
@router.post(
    "/skeleton/tenders",
    response_model=UploadAcceptedResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def upload_tender(
    file: UploadFile = File(...),
    user: User = Depends(require_login),
    db: Session = Depends(get_skeleton_db),
):
    """Save uploaded PDF/DOCX, create DB row (status='processing'), and enqueue Celery job."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file must have a filename.")

    suffix = Path(file.filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .pdf and .docx tender files are supported.",
        )

    data = await file.read()
    saved_path = save_upload_to_disk(file, data)

    tender = UploadedTender(
        owner_id=user.id,
        filename=Path(file.filename).name,
        file_path=saved_path,
        status="processing",
    )
    db.add(tender)
    db.commit()
    db.refresh(tender)

    # Enqueue background job on Redis via Celery (.delay) — returns immediately
    try:
        process_tender.delay(tender.id, saved_path)
    except Exception as exc:
        tender.status = "failed"
        tender.error_message = f"Could not enqueue Celery task (is Redis running?): {exc}"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=tender.error_message,
        ) from exc

    return UploadAcceptedResponse(tender_id=tender.id, status="processing")


@router.get("/skeleton/tenders", response_model=list[UploadedTenderSummary])
def list_uploaded_tenders(
    user: User = Depends(require_login),
    db: Session = Depends(get_skeleton_db),
):
    return (
        db.query(UploadedTender)
        .filter(UploadedTender.owner_id == user.id)
        .order_by(UploadedTender.id.desc())
        .all()
    )


@router.get("/skeleton/tenders/{tender_id}", response_model=UploadedTenderDetail)
def get_uploaded_tender(
    tender_id: int,
    user: User = Depends(require_login),
    db: Session = Depends(get_skeleton_db),
):
    tender = (
        db.query(UploadedTender)
        .filter(UploadedTender.id == tender_id, UploadedTender.owner_id == user.id)
        .first()
    )
    if tender is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Uploaded tender not found.",
        )
    return tender


# ---------------------------------------------------------------------------
# Stripe Test Mode Checkout
# ---------------------------------------------------------------------------
@router.post("/checkout", response_model=CheckoutResponse)
def create_checkout(user: User = Depends(require_login)):
    """Create a Stripe Checkout Session in test mode (£10.00 GBP) and return its URL."""
    secret_key = os.getenv("STRIPE_SECRET_KEY")
    if not secret_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "STRIPE_SECRET_KEY is not set. Add your test key "
                "(STRIPE_SECRET_KEY=sk_test_...) to .env and restart the server."
            ),
        )

    import stripe

    stripe.api_key = secret_key

    try:
        session = stripe.checkout.Session.create(
            mode="payment",
            customer_email=user.email,
            line_items=[
                {
                    "price_data": {
                        "currency": "gbp",
                        "unit_amount": 1000,  # £10.00 in pence
                        "product_data": {"name": "Tender analysis"},
                    },
                    "quantity": 1,
                }
            ],
            success_url=f"{FRONTEND_URL}/success",
            cancel_url=f"{FRONTEND_URL}/cancel",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Stripe Checkout session creation failed: {exc}",
        ) from exc

    if not session.url:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Stripe did not return a checkout URL.",
        )

    return CheckoutResponse(url=session.url)


# ---------------------------------------------------------------------------
# Standalone FastAPI app (optional)
# ---------------------------------------------------------------------------
app = FastAPI(title="Week 6 — Walking Skeleton API")
app.include_router(router)
