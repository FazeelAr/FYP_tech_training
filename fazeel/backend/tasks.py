r"""Week 6: Celery background task tying together Week 4 and Week 5.

Run the worker with:
    .\.venv\Scripts\celery -A fazeel.backend.tasks worker --loglevel=info --pool=solo
(Use `--pool=solo` on Windows; omit it on Linux/Docker.)
"""

import logging
from pathlib import Path

logger = logging.getLogger(__name__)

try:
    from fazeel.backend.celery_app import celery_app
    from fazeel.backend.clause_classifier_api import classify_clause
    from fazeel.backend.documents_embeddings_api import (
        extract_requirements,
        parse_docx_bytes,
        parse_pdf_bytes,
    )
    from fazeel.backend.walking_skeleton_models import (
        SessionLocal,
        TenderRequirement,
        UploadedTender,
        init_skeleton_tables,
    )
except ImportError:
    from celery_app import celery_app
    from clause_classifier_api import classify_clause
    from documents_embeddings_api import (
        extract_requirements,
        parse_docx_bytes,
        parse_pdf_bytes,
    )
    from walking_skeleton_models import (
        SessionLocal,
        TenderRequirement,
        UploadedTender,
        init_skeleton_tables,
    )


def extract_text_from_path(file_path: str) -> str:
    """Read a PDF (PyMuPDF) or DOCX (python-docx) from disk and return plain text."""
    path = Path(file_path)
    data = path.read_bytes()
    suffix = path.suffix.lower()

    if suffix == ".pdf":
        parsed = parse_pdf_bytes(data)
    elif suffix == ".docx":
        parsed = parse_docx_bytes(data)
    else:
        raise ValueError(f"Unsupported tender file type: {suffix}")

    return parsed["full_text"]


@celery_app.task(name="fazeel.backend.tasks.process_tender")
def process_tender(tender_id: int, file_path: str) -> dict:
    """Background pipeline: parse -> extract shall/must -> classify -> save to Postgres."""
    init_skeleton_tables()
    db = SessionLocal()

    try:
        tender = db.query(UploadedTender).filter(UploadedTender.id == tender_id).first()
        if tender is None:
            return {"tender_id": tender_id, "status": "missing"}

        # Week 4: parse document & extract shall/must requirements
        text = extract_text_from_path(file_path)
        reqs = extract_requirements(text)

        # Week 5: classify each requirement with Claude (forced tool output + citation)
        saved_count = 0
        for req_text in reqs:
            result = classify_clause(req_text, prompt_version="detailed")
            db.add(
                TenderRequirement(
                    tender_id=tender_id,
                    requirement_text=req_text,
                    outcome=result["outcome"],
                    citation=result["citation"],
                    confidence=result.get("confidence"),
                    citation_is_verbatim=bool(result.get("citation_is_verbatim")),
                )
            )
            saved_count += 1

        tender.status = "done"
        tender.error_message = None
        db.commit()
        return {"tender_id": tender_id, "status": "done", "count": saved_count}

    except Exception as exc:
        db.rollback()
        logger.exception("Tender processing failed for tender_id=%s.", tender_id)
        tender = db.query(UploadedTender).filter(UploadedTender.id == tender_id).first()
        if tender is not None:
            tender.status = "failed"
            tender.error_message = (
                "An error occurred while processing this tender. Please try again later."
            )
            db.commit()
        return {"tender_id": tender_id, "status": "failed"}
    finally:
        db.close()
