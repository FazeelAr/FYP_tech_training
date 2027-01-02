r"""Week 4: Documents (PyMuPDF & python-docx), Requirements Extraction, Embeddings & pgvector.

Can be run standalone:
    .\.venv\Scripts\uvicorn fazeel.backend.documents_embeddings_api:app --reload
Or used as a router mounted into `fazeel/backend/tender_notices_api.py`.
"""

import io
import logging
import os
import re

logger = logging.getLogger(__name__)
from functools import lru_cache
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, File, Form, HTTPException, Query, UploadFile, status
from pydantic import BaseModel, Field

load_dotenv()

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
EMBEDDING_DIM = 384  # Must match the vector(384) column in Postgres

REQ_PATTERN = re.compile(r"\b(shall|must)\b", re.IGNORECASE)

router = APIRouter(prefix="/documents", tags=["Week 4: Documents & Embeddings"])


# ---------------------------------------------------------------------------
# 1. PyMuPDF (fitz) — Reading a PDF
# ---------------------------------------------------------------------------
def parse_pdf_bytes(data: bytes, heading_font_size: float = 14.0) -> dict[str, Any]:
    """Extract page count, page texts, TOC outline headings, and font-size headings."""
    import pymupdf as fitz  # PyMuPDF (modern alias avoids fitz FutureWarning)

    pages: list[dict[str, Any]] = []
    font_headings: list[dict[str, Any]] = []

    with fitz.open(stream=data, filetype="pdf") as doc:
        page_count = doc.page_count

        # 1a. Bookmarks / outline headings (many tenders include a TOC)
        toc_headings = [
            {"level": level, "title": title, "page": page_num}
            for level, title, page_num in doc.get_toc()
        ]

        # 1b. Plain text per page + font-size heading heuristic
        for page_num, page in enumerate(doc, start=1):
            text = page.get_text()
            pages.append({"page": page_num, "text": text})

            page_dict = page.get_text("dict")
            for block in page_dict.get("blocks", []):
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        span_text = span.get("text", "").strip()
                        if span_text and span.get("size", 0) >= heading_font_size:
                            font_headings.append(
                                {
                                    "page": page_num,
                                    "size": round(float(span["size"]), 1),
                                    "text": span_text,
                                }
                            )

    full_text = "\n\n".join(page["text"] for page in pages)
    return {
        "file_type": "pdf",
        "page_count": page_count,
        "toc_headings": toc_headings,
        "font_headings": font_headings,
        "pages": pages,
        "full_text": full_text,
    }


# ---------------------------------------------------------------------------
# 2. python-docx — Reading a Word (.docx) file
# ---------------------------------------------------------------------------
def parse_docx_bytes(data: bytes) -> dict[str, Any]:
    """Extract headings, paragraphs, and table rows from a DOCX document."""
    from docx import Document

    doc = Document(io.BytesIO(data))

    headings: list[dict[str, str]] = []
    paragraphs: list[str] = []
    text_parts: list[str] = []

    for p in doc.paragraphs:
        text = p.text.strip()
        if not text:
            continue
        style_name = p.style.name if p.style and p.style.name else ""
        if style_name.startswith("Heading"):
            headings.append({"style": style_name, "text": text})
        else:
            paragraphs.append(text)
        text_parts.append(text)

    # Tables are separate from doc.paragraphs in Word — always read both.
    tables: list[list[list[str]]] = []
    for table in doc.tables:
        rows: list[list[str]] = []
        for row in table.rows:
            cell_values = [cell.text.strip() for cell in row.cells]
            rows.append(cell_values)
            row_text = " | ".join(v for v in cell_values if v)
            if row_text:
                text_parts.append(row_text)
        tables.append(rows)

    return {
        "file_type": "docx",
        "headings": headings,
        "paragraphs": paragraphs,
        "tables": tables,
        "full_text": "\n".join(text_parts),
    }


# ---------------------------------------------------------------------------
# 3. Extracting shall/must requirements (regex baseline)
# ---------------------------------------------------------------------------
def split_sentences(text: str) -> list[str]:
    """Split text into sentences using punctuation boundaries."""
    return re.split(r"(?<=[.!?])\s+", text.strip()) if text.strip() else []


def extract_requirements(text: str) -> list[str]:
    """Return sentences containing 'shall' or 'must' (case-insensitive)."""
    return [s.strip() for s in split_sentences(text) if REQ_PATTERN.search(s)]


# ---------------------------------------------------------------------------
# 4. Embeddings — SentenceTransformer (local, 384 dimensions)
# ---------------------------------------------------------------------------
@lru_cache(maxsize=1)
def get_embedding_model():
    """Lazily load all-MiniLM-L6-v2 once per process."""
    try:
        from sentence_transformers import SentenceTransformer
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "sentence-transformers is not installed. "
                "Install it with: uv pip install sentence-transformers"
            ),
        ) from exc

    return SentenceTransformer(EMBEDDING_MODEL_NAME)


def embed_text(text: str) -> list[float]:
    model = get_embedding_model()
    return model.encode(text).tolist()


def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []
    model = get_embedding_model()
    return model.encode(texts).tolist()


# ---------------------------------------------------------------------------
# 5. pgvector — Postgres connection, table creation, insert & cosine search
# ---------------------------------------------------------------------------
def _get_psycopg_dsn() -> str:
    """Convert SQLAlchemy DATABASE_URL (e.g. postgresql+psycopg2://) to psycopg DSN."""
    raw_url = os.getenv(
        "DATABASE_URL",
        "postgresql://postgres:postgres@localhost:5432/tenders_db",
    )
    return re.sub(r"^postgresql\+[a-z0-9_]+://", "postgresql://", raw_url)


def _open_pgvector_connection():
    """Open a psycopg connection with pgvector registered and requirements table ready."""
    import psycopg
    from pgvector.psycopg import register_vector

    try:
        conn = psycopg.connect(_get_psycopg_dsn(), autocommit=True)
    except Exception:
        logger.exception("Could not connect to PostgreSQL for pgvector operations.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Vector search service is temporarily unavailable. Please try again later.",
        )

    try:
        with conn.cursor() as cur:
            cur.execute("CREATE EXTENSION IF NOT EXISTS vector")
    except Exception:
        conn.close()
        logger.exception("pgvector extension ('vector') is not available on PostgreSQL server.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Vector search service is temporarily unavailable. Please try again later.",
        )

    register_vector(conn)

    with conn.cursor() as cur:
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS requirements (
                id        SERIAL PRIMARY KEY,
                tender    TEXT,
                text      TEXT,
                embedding vector({EMBEDDING_DIM})
            )
            """
        )

    return conn


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class ExtractRequirementsRequest(BaseModel):
    text: str


class EmbeddingRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, description="One or more texts to embed")


class EmbeddingResponse(BaseModel):
    model: str
    dimensions: int
    embeddings: list[list[float]]


class RequirementInsertRequest(BaseModel):
    tender: str
    texts: list[str] = Field(..., min_length=1)


class RequirementSearchHit(BaseModel):
    id: int
    tender: str | None
    text: str
    distance: float


# ---------------------------------------------------------------------------
# FastAPI Endpoints
# ---------------------------------------------------------------------------
@router.post("/parse")
async def parse_document(
    file: UploadFile = File(...),
    heading_font_size: float = Form(14.0),
):
    """Parse a PDF (PyMuPDF) or DOCX (python-docx) and extract shall/must requirements."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file must have a filename.")

    suffix = Path(file.filename).suffix.lower()
    data = await file.read()

    if suffix == ".pdf":
        parsed = parse_pdf_bytes(data, heading_font_size=heading_font_size)
    elif suffix == ".docx":
        parsed = parse_docx_bytes(data)
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Upload a .pdf or .docx file.",
        )

    requirements = extract_requirements(parsed["full_text"])
    return {
        "file_name": file.filename,
        **parsed,
        "requirement_count": len(requirements),
        "requirements": requirements,
    }


@router.post("/requirements/extract")
def extract_requirements_endpoint(payload: ExtractRequirementsRequest):
    """Extract sentences containing 'shall' or 'must' from plain text (regex baseline)."""
    requirements = extract_requirements(payload.text)
    return {
        "requirement_count": len(requirements),
        "requirements": requirements,
    }


@router.post("/embeddings", response_model=EmbeddingResponse)
def create_embeddings(payload: EmbeddingRequest):
    """Generate 384-dim embeddings using local SentenceTransformer ('all-MiniLM-L6-v2')."""
    vectors = embed_texts(payload.texts)
    return EmbeddingResponse(
        model=EMBEDDING_MODEL_NAME,
        dimensions=len(vectors[0]) if vectors else EMBEDDING_DIM,
        embeddings=vectors,
    )


@router.post("/requirements/insert")
def insert_requirements(payload: RequirementInsertRequest):
    """Embed requirement texts and store them in Postgres `requirements` (pgvector)."""
    vectors = embed_texts(payload.texts)
    conn = _open_pgvector_connection()
    inserted_ids: list[int] = []
    try:
        with conn.cursor() as cur:
            for req_text, vec in zip(payload.texts, vectors):
                cur.execute(
                    """
                    INSERT INTO requirements (tender, text, embedding)
                    VALUES (%s, %s, %s)
                    RETURNING id
                    """,
                    (payload.tender, req_text, vec),
                )
                row = cur.fetchone()
                if row:
                    inserted_ids.append(row[0])
    finally:
        conn.close()

    return {
        "tender": payload.tender,
        "inserted_count": len(inserted_ids),
        "inserted_ids": inserted_ids,
        "model": EMBEDDING_MODEL_NAME,
        "dimensions": EMBEDDING_DIM,
    }


@router.post("/requirements/index")
async def index_document_requirements(
    file: UploadFile = File(...),
    tender: str | None = Form(None),
    heading_font_size: float = Form(14.0),
):
    """Full Week 4 pipeline: PDF/DOCX -> parse -> shall/must regex -> embed -> pgvector."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file must have a filename.")

    suffix = Path(file.filename).suffix.lower()
    data = await file.read()

    if suffix == ".pdf":
        parsed = parse_pdf_bytes(data, heading_font_size=heading_font_size)
    elif suffix == ".docx":
        parsed = parse_docx_bytes(data)
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Upload a .pdf or .docx file.",
        )

    requirements = extract_requirements(parsed["full_text"])
    tender_name = tender.strip() if tender and tender.strip() else file.filename

    if not requirements:
        return {
            "tender": tender_name,
            "file_name": file.filename,
            "file_type": parsed["file_type"],
            "requirement_count": 0,
            "inserted_count": 0,
            "requirements": [],
        }

    vectors = embed_texts(requirements)
    conn = _open_pgvector_connection()
    inserted_ids: list[int] = []
    try:
        with conn.cursor() as cur:
            for req_text, vec in zip(requirements, vectors):
                cur.execute(
                    """
                    INSERT INTO requirements (tender, text, embedding)
                    VALUES (%s, %s, %s)
                    RETURNING id
                    """,
                    (tender_name, req_text, vec),
                )
                row = cur.fetchone()
                if row:
                    inserted_ids.append(row[0])
    finally:
        conn.close()

    return {
        "tender": tender_name,
        "file_name": file.filename,
        "file_type": parsed["file_type"],
        "requirement_count": len(requirements),
        "inserted_count": len(inserted_ids),
        "inserted_ids": inserted_ids,
        "requirements": requirements,
    }


@router.get("/requirements/search", response_model=list[RequirementSearchHit])
def search_requirements(
    q: str = Query(..., min_length=1, description="Natural-language search query"),
    limit: int = Query(5, ge=1, le=50),
    tender: str | None = Query(None, description="Optional tender name filter"),
):
    """Search requirements by meaning using pgvector cosine distance (`<=>`).

    Lower distance = closer meaning.
    """
    query_vec = embed_text(q)
    conn = _open_pgvector_connection()
    try:
        with conn.cursor() as cur:
            if tender:
                cur.execute(
                    """
                    SELECT id, tender, text, embedding <=> %s AS distance
                    FROM requirements
                    WHERE tender = %s
                    ORDER BY distance
                    LIMIT %s
                    """,
                    (query_vec, tender, limit),
                )
            else:
                cur.execute(
                    """
                    SELECT id, tender, text, embedding <=> %s AS distance
                    FROM requirements
                    ORDER BY distance
                    LIMIT %s
                    """,
                    (query_vec, limit),
                )
            rows = cur.fetchall()
    finally:
        conn.close()

    return [
        RequirementSearchHit(
            id=row[0],
            tender=row[1],
            text=row[2],
            distance=round(float(row[3]), 4),
        )
        for row in rows
    ]


# ---------------------------------------------------------------------------
# Standalone FastAPI app (optional)
# ---------------------------------------------------------------------------
app = FastAPI(title="Week 4 — Documents, Embeddings & pgvector API")
app.include_router(router)
