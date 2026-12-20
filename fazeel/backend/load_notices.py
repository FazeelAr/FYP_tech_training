"""Load collected tender notices from a JSON file into PostgreSQL.

Usage:
    .\.venv\Scripts\python.exe -m fazeel.load_notices path\to\notices.json
"""

import json
import sys
from pathlib import Path

from fazeel.backend.tender_notices_api import (
    Base,
    SessionLocal,
    TenderNotice,
    TenderNoticeCreate,
    engine,
)

DEFAULT_JSON_PATH = Path(__file__).parent / "tender_notices.json"


def load_notices_from_json(json_path: Path) -> tuple[int, int]:
    """Insert notices from a JSON array into `tender_notices`, skipping duplicates."""
    if not json_path.exists():
        raise FileNotFoundError(f"Notices file not found: {json_path}")

    with json_path.open("r", encoding="utf-8") as file:
        raw_notices = json.load(file)

    if not isinstance(raw_notices, list):
        raise ValueError("Expected the JSON file to contain a list of notice objects.")

    Base.metadata.create_all(bind=engine)

    inserted = 0
    skipped = 0

    with SessionLocal() as db:
        for item in raw_notices:
            payload = TenderNoticeCreate.model_validate(item)
            exists = (
                db.query(TenderNotice.id)
                .filter(TenderNotice.reference_no == payload.reference_no)
                .first()
            )
            if exists is not None:
                skipped += 1
                continue

            db.add(TenderNotice(**payload.model_dump()))
            inserted += 1

        db.commit()

    return inserted, skipped


def main() -> None:
    target_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_JSON_PATH
    inserted, skipped = load_notices_from_json(target_path)
    print(f"Loaded notices from {target_path}: {inserted} inserted, {skipped} skipped.")


if __name__ == "__main__":
    main()
