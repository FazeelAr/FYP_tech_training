FROM python:3.11-slim

WORKDIR /app

ENV PIP_DEFAULT_TIMEOUT=180 \
    PIP_RETRIES=5 \
    UV_HTTP_TIMEOUT=180

RUN pip install --no-cache-dir --default-timeout=180 --retries 5 uv

COPY fazeel/backend /app/fazeel/backend

RUN uv pip install --system --no-cache \
    fastapi uvicorn sqlalchemy psycopg2-binary "psycopg[binary]" \
    python-dotenv python-multipart pymupdf python-docx pgvector \
    anthropic google-genai celery redis stripe itsdangerous

EXPOSE 8000

CMD ["uvicorn", "fazeel.backend.tender_notices_api:app", "--host", "0.0.0.0", "--port", "8000"]
