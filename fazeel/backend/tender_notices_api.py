import uvicorn
import logging
import os
from collections.abc import Generator
from contextlib import asynccontextmanager
from datetime import date, datetime

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

try:
    from fazeel.backend.clause_classifier_api import router as classifier_router
    from fazeel.backend.documents_embeddings_api import router as documents_router
    from fazeel.backend.walking_skeleton_api import router as skeleton_router
except ImportError:
    from clause_classifier_api import router as classifier_router
    from documents_embeddings_api import router as documents_router
    from walking_skeleton_api import router as skeleton_router
from pydantic import BaseModel, ConfigDict
from sqlalchemy import Date, DateTime, Float, Integer, String, Text, create_engine, func, or_, true
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

# Load environment variables from .env
load_dotenv()

# ---------------------------------------------------------------------------
# 1. Database Configuration (PostgreSQL + SQLAlchemy)
# ---------------------------------------------------------------------------
# Set DATABASE_URL in .env or your environment, for example:
#   postgresql+psycopg2://<user>:<password>@localhost:5432/<database_name>
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://postgres:postgres@localhost:5432/tenders_db",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


# ---------------------------------------------------------------------------
# 2. SQLAlchemy ORM Model -> `tender_notices` Table
# ---------------------------------------------------------------------------
class TenderNotice(Base):
    __tablename__ = "tender_notices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    reference_no: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    organization: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[str | None] = mapped_column(String(100), nullable=True)
    estimated_budget: Mapped[float | None] = mapped_column(Float, nullable=True)
    published_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    submission_deadline: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="open", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


# ---------------------------------------------------------------------------
# 3. Pydantic Schemas
# ---------------------------------------------------------------------------
class TenderNoticeCreate(BaseModel):
    reference_no: str
    title: str
    organization: str
    description: str | None = None
    category: str | None = None
    estimated_budget: float | None = None
    published_date: date | None = None
    submission_deadline: date
    status: str = "open"


class TenderNoticeResponse(TenderNoticeCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


# ---------------------------------------------------------------------------
# 4. FastAPI App & Lifespan (creates table on startup)
# ---------------------------------------------------------------------------
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:
        logger.warning(
            "Database unavailable at startup (%s). "
            "Set DATABASE_URL to enable database-backed routes.",
            exc,
        )
    yield


app = FastAPI(title="Tender Notices API", lifespan=lifespan)

# Allow the Next.js frontend (localhost:3000) to call this API from the browser
cors_origins = os.getenv(
    "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in cors_origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Week 4 documents, requirements extraction, embeddings & pgvector routes
app.include_router(documents_router)

# Mount Week 5 Claude API four-outcome clause classifier routes
app.include_router(classifier_router)

# Mount Week 6 Walking Skeleton (auth, Celery upload, polling, Stripe test checkout)
app.include_router(skeleton_router)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------------------------------------------------------------------
# 5. API Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
def root():
    return {"message": "Tender Notices API connected to PostgreSQL"}


@app.post(
    "/tenders/",
    response_model=TenderNoticeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_tender_notice(payload: TenderNoticeCreate, db: Session = Depends(get_db)):
    tender = TenderNotice(**payload.model_dump())
    db.add(tender)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Tender notice with reference_no '{payload.reference_no}' already exists.",
        )
    db.refresh(tender)
    return tender


@app.get("/tenders/", response_model=list[TenderNoticeResponse])
def list_tender_notices(
    skip: int = 0,
    limit: int = 20,
    status_filter: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(TenderNotice)
    if status_filter:
        query = query.filter(TenderNotice.status == status_filter)
    return query.order_by(TenderNotice.id.desc()).offset(skip).limit(limit).all()


@app.get("/tenders/search", response_model=list[TenderNoticeResponse])
def search_tender_notices(
    q: str | None = None,
    category: str | None = None,
    organization: str | None = None,
    status_filter: str | None = None,
    min_budget: float | None = None,
    max_budget: float | None = None,
    deadline_after: date | None = None,
    deadline_before: date | None = None,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    query = db.query(TenderNotice)

    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                TenderNotice.title.ilike(pattern),
                TenderNotice.description.ilike(pattern),
                TenderNotice.organization.ilike(pattern),
                TenderNotice.reference_no.ilike(pattern),
                TenderNotice.category.ilike(pattern),
            )
        )
    if category:
        query = query.filter(TenderNotice.category.ilike(f"%{category}%"))
    if organization:
        query = query.filter(TenderNotice.organization.ilike(f"%{organization}%"))
    if status_filter:
        query = query.filter(TenderNotice.status == status_filter)
    if min_budget is not None:
        query = query.filter(TenderNotice.estimated_budget >= min_budget)
    if max_budget is not None:
        query = query.filter(TenderNotice.estimated_budget <= max_budget)
    if deadline_after is not None:
        query = query.filter(TenderNotice.submission_deadline >= deadline_after)
    if deadline_before is not None:
        query = query.filter(TenderNotice.submission_deadline <= deadline_before)

    return query.order_by(TenderNotice.submission_deadline.asc(), TenderNotice.id.desc()).offset(skip).limit(limit).all()


@app.get("/tenders/{tender_id}", response_model=TenderNoticeResponse)
def get_tender_notice(tender_id: int, db: Session = Depends(get_db)):
    tender = db.query(TenderNotice).filter(TenderNotice.id == tender_id).first()
    if tender is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tender notice not found.",
        )
    return tender


@app.delete("/tenders/{tender_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tender_notice(tender_id: int, db: Session = Depends(get_db)):
    tender = db.query(TenderNotice).filter(TenderNotice.id == tender_id).first()
    if tender is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tender notice not found.",
        )
    db.delete(tender)
    db.commit()



if __name__ == "__main__":
    uvicorn.run(app, port=8000)