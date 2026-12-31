# PRD Section 14 — Technical Approach and Feasibility

> Status: Draft template populated with our Week 4–6 walking skeleton architecture.
> Fill in measured numbers from your 3 real tenders and 20+ hand-labelled clauses before Saturday review.

## 1. Parsing Quality

- **PDF (`pymupdf` / `fitz`):**
  - Extracts page count, plain text per page, TOC outline bookmarks (`get_toc()`), and font-size headings (`size >= 14`).
  - *Observed limitations:* Multi-column layouts may interleave reading order; line breaks can split sentences across lines; scanned PDFs with no text layer return empty text (requires OCR later).
- **DOCX (`python-docx`):**
  - Extracts headings (`Heading*` styles), body paragraphs, and table cells separately (since `doc.paragraphs` excludes table text).
  - *Observed limitations:* Table rows are joined with `|`, losing merged-cell/header relationships.
- **Requirement extraction (regex baseline `\b(shall|must)\b`):**
  - Fast baseline, sensitive to line-break sentence splits, headings containing "shall", and negation.
  - *Measured failure rate on 3 real tenders:* `TODO — record after running on 3 tenders`.

## 2. Clause Detection Accuracy (Week 5)

- **Model:** `claude-sonnet-4-5` via forced tool calling (`classify_clause`) with strict 4-outcome enum:
  - `no_restriction_found`
  - `disclosure_only`
  - `onshore_data_offshore_dev_possible`
  - `hard_bar`
- **Citation rule:** Verbatim substring check (`citation in clause_text`). Non-verbatim citations are flagged (`citation_is_verbatim = false`).
- **Measured accuracy (baseline prompt):** `TODO — run python -m fazeel.backend.evaluate_classifier --prompt baseline`
- **Measured accuracy (detailed prompt):** `TODO — run python -m fazeel.backend.evaluate_classifier --prompt detailed`
- **Confusion matrix & misses:** `TODO — paste CLI output here`

## 3. Architecture Decisions

- **Backend:** FastAPI (Python 3.11) with modular routers (`tender_notices_api.py`, `documents_embeddings_api.py`, `clause_classifier_api.py`, `walking_skeleton_api.py`).
- **Frontend:** Next.js 16 (App Router, TypeScript/TSX, Tailwind CSS) with `/login`, `/tenders/new`, and `/tenders/[id]` polling pages.
- **Database:** PostgreSQL + `pgvector` (`vector(384)` for `all-MiniLM-L6-v2` embeddings).
- **Background jobs:** Celery worker backed by Redis (`process_tender.delay(tender_id, file_path)`).
- **Auth (skeleton):** Minimal `users` table with `scrypt`-hashed passwords and signed `HttpOnly` session cookies (`itsdangerous`). Every `/skeleton/tenders*` and `/checkout` route depends on `require_login`.
- **Payments (test mode):** Stripe Checkout Session (`POST /checkout`, £10.00 GBP test payment) redirecting to Stripe's hosted page; `/success` and `/cancel` return pages.
- **Deployment:** Docker Compose (`fazeel/docker-compose.yml`) packaging all 5 services (`frontend`, `backend`, `postgres`, `redis`, `celery-worker`) on one test VM behind a reverse proxy (Caddy/nginx).
  - **Cloud provider chosen:** `TODO — AWS or Azure (and why)`
  - **Test URL:** `TODO — record deployed test URL here`

## 4. Risks and Open Technical Questions

1. **No formal schema locked yet** — current tables (`tender_notices`, `users`, `uploaded_tenders`, `tender_requirements`, `requirements`) are minimal walking-skeleton tables.
2. **No accuracy target set** — need team agreement on acceptable precision/recall across the 4 outcomes.
3. **Scanned PDFs** — PyMuPDF does not OCR image-only PDFs.
4. **Embeddings model choice** — local `all-MiniLM-L6-v2` (384 dims) vs hosted API (Voyage/OpenAI) for production.
5. **Claude API cost & latency** — classifying dozens of extracted clauses sequentially inside Celery adds latency and token cost.
6. **Stripe productionization** — webhooks, subscriptions, and payment gating are intentionally deferred out of the walking skeleton.
7. **Cloud & CI/CD** — final deployment target (AWS vs Azure) and automated CI/CD pipeline remain undecided.
