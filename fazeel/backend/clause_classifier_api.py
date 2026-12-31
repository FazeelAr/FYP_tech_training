r"""Week 5: Claude API & Four-Outcome Tender Clause Classifier.

Uses forced tool calling (`tool_choice`) so Claude returns guaranteed-shape JSON
with one of four outcomes, a verbatim citation, and a confidence level.

Requires `ANTHROPIC_API_KEY` in `.env` or your environment.
Can be run standalone:
    .\.venv\Scripts\uvicorn fazeel.backend.clause_classifier_api:app --reload
Or mounted into `fazeel/backend/tender_notices_api.py`.
"""

import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, status
from pydantic import BaseModel, Field

load_dotenv()

# ---------------------------------------------------------------------------
# Constants & Outcome Enum
# ---------------------------------------------------------------------------
DEFAULT_MODEL = os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-5")

OUTCOMES: list[str] = [
    "no_restriction_found",
    "disclosure_only",
    "onshore_data_offshore_dev_possible",
    "hard_bar",
]

OutcomeLiteral = Literal[
    "no_restriction_found",
    "disclosure_only",
    "onshore_data_offshore_dev_possible",
    "hard_bar",
]

ConfidenceLiteral = Literal["low", "medium", "high"]
PromptVersion = Literal["baseline", "detailed"]

# Section 2: Initial concise system prompt
SYSTEM_PROMPT_BASELINE = (
    "You classify tender clauses about data location and offshore development. "
    "Choose exactly one outcome. Quote the clause verbatim in 'citation'. "
    "Do not paraphrase. "
    "If nothing restricts location, choose no_restriction_found and quote the closest relevant text."
)

# Section 4: Improved system prompt with explicit outcome definitions
SYSTEM_PROMPT_DETAILED = """You classify tender clauses about data location and offshore development.

Outcomes:
- no_restriction_found: the clause places no location or offshore restriction.
- disclosure_only: the supplier must disclose where data is held or where work happens, but may do so freely.
- onshore_data_offshore_dev_possible: data must stay onshore, but development/processing by offshore staff is permitted.
- hard_bar: an absolute prohibition on offshore data or offshore development.

Rules:
- Choose exactly one outcome.
- 'citation' must be a verbatim substring of the clause. Do not paraphrase.
- If unsure between disclosure_only and no_restriction_found, prefer no_restriction_found only if there is no disclosure duty at all.
"""

CLASSIFIER_TOOL: dict = {
    "name": "classify_clause",
    "description": "Classify a tender clause about offshore/data-location restrictions.",
    "input_schema": {
        "type": "object",
        "properties": {
            "outcome": {"type": "string", "enum": OUTCOMES},
            "citation": {
                "type": "string",
                "description": (
                    "The exact quoted sentence(s) from the clause that justify the outcome. "
                    "Must be a verbatim substring."
                ),
            },
            "confidence": {"type": "string", "enum": ["low", "medium", "high"]},
        },
        "required": ["outcome", "citation"],
    },
}

router = APIRouter(prefix="/classifier", tags=["Week 5: Clause Classification"])


# ---------------------------------------------------------------------------
# Claude API Client & Classification Logic
# ---------------------------------------------------------------------------
def _get_anthropic_client():
    """Return an Anthropic client reading ANTHROPIC_API_KEY from the environment."""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "ANTHROPIC_API_KEY is not set. Add it to your .env file "
                "(e.g., ANTHROPIC_API_KEY=sk-ant-...) and restart the server."
            ),
        )

    try:
        import anthropic
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="anthropic package is not installed. Run: uv pip install anthropic",
        ) from exc

    return anthropic.Anthropic(api_key=api_key)


def is_verbatim_citation(citation: str, source_clause: str) -> bool:
    """Return True if `citation` is an exact non-empty substring of `source_clause`."""
    return bool(citation) and citation in source_clause


def classify_clause(
    clause_text: str,
    prompt_version: PromptVersion = "detailed",
    model: str | None = None,
) -> dict:
    """Classify a single tender clause using forced tool use (`classify_clause`)."""
    client = _get_anthropic_client()
    system_prompt = (
        SYSTEM_PROMPT_DETAILED if prompt_version == "detailed" else SYSTEM_PROMPT_BASELINE
    )
    selected_model = model or DEFAULT_MODEL

    try:
        message = client.messages.create(
            model=selected_model,
            max_tokens=500,
            system=system_prompt,
            tools=[CLASSIFIER_TOOL],
            tool_choice={"type": "tool", "name": "classify_clause"},
            messages=[{"role": "user", "content": clause_text}],
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Claude API call failed: {exc}",
        ) from exc

    for block in message.content:
        if block.type == "tool_use" and block.name == "classify_clause":
            data = dict(block.input)
            citation = str(data.get("citation", ""))
            return {
                "outcome": data["outcome"],
                "citation": citation,
                "confidence": data.get("confidence"),
                "citation_is_verbatim": is_verbatim_citation(citation, clause_text),
                "prompt_version": prompt_version,
                "model": selected_model,
            }

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail="No tool_use block named 'classify_clause' returned by Claude.",
    )


def compute_metrics(y_true: list[str], y_pred: list[str]) -> tuple[float, list[list[int]]]:
    """Compute accuracy and confusion matrix (uses scikit-learn if available)."""
    try:
        from sklearn.metrics import accuracy_score, confusion_matrix

        acc = float(accuracy_score(y_true, y_pred))
        matrix = confusion_matrix(y_true, y_pred, labels=OUTCOMES).tolist()
        return acc, matrix
    except ImportError:
        correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
        acc = correct / len(y_true) if y_true else 0.0
        index = {label: i for i, label in enumerate(OUTCOMES)}
        matrix = [[0 for _ in OUTCOMES] for _ in OUTCOMES]
        for t, p in zip(y_true, y_pred):
            if t in index and p in index:
                matrix[index[t]][index[p]] += 1
        return acc, matrix


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class ClassifyRequest(BaseModel):
    clause_text: str = Field(..., min_length=1)
    prompt_version: PromptVersion = "detailed"
    model: str | None = None


class ClassifyResponse(BaseModel):
    outcome: OutcomeLiteral
    citation: str
    confidence: ConfidenceLiteral | None = None
    citation_is_verbatim: bool
    prompt_version: PromptVersion
    model: str


class BatchClassifyRequest(BaseModel):
    clauses: list[str] = Field(..., min_length=1)
    prompt_version: PromptVersion = "detailed"
    model: str | None = None


class LabeledClause(BaseModel):
    clause_text: str = Field(..., min_length=1)
    true_outcome: OutcomeLiteral


class EvaluateRequest(BaseModel):
    test_set: list[LabeledClause] = Field(..., min_length=1)
    prompt_version: PromptVersion = "detailed"
    model: str | None = None


# ---------------------------------------------------------------------------
# FastAPI Endpoints
# ---------------------------------------------------------------------------
@router.get("/outcomes")
def list_outcomes():
    """Return the four valid classification outcomes and their descriptions."""
    return {
        "outcomes": OUTCOMES,
        "model": DEFAULT_MODEL,
        "api_key_configured": bool(os.getenv("ANTHROPIC_API_KEY")),
    }


@router.post("/classify", response_model=ClassifyResponse)
def classify_endpoint(payload: ClassifyRequest):
    """Classify a single tender clause into one of four outcomes with a verbatim citation."""
    result = classify_clause(
        clause_text=payload.clause_text,
        prompt_version=payload.prompt_version,
        model=payload.model,
    )
    return ClassifyResponse(**result)


@router.post("/classify/batch", response_model=list[ClassifyResponse])
def classify_batch_endpoint(payload: BatchClassifyRequest):
    """Classify multiple tender clauses sequentially."""
    results = [
        ClassifyResponse(
            **classify_clause(
                clause_text=clause,
                prompt_version=payload.prompt_version,
                model=payload.model,
            )
        )
        for clause in payload.clauses
    ]
    return results


@router.post("/evaluate")
def evaluate_endpoint(payload: EvaluateRequest):
    """Run the classifier against labeled clauses and return accuracy + confusion matrix."""
    y_true: list[str] = []
    y_pred: list[str] = []
    failures: list[dict] = []
    non_verbatim: list[dict] = []

    for item in payload.test_set:
        res = classify_clause(
            clause_text=item.clause_text,
            prompt_version=payload.prompt_version,
            model=payload.model,
        )
        y_true.append(item.true_outcome)
        y_pred.append(res["outcome"])

        if res["outcome"] != item.true_outcome:
            failures.append(
                {
                    "clause_text": item.clause_text,
                    "true_outcome": item.true_outcome,
                    "predicted_outcome": res["outcome"],
                    "citation": res["citation"],
                }
            )
        if not res["citation_is_verbatim"]:
            non_verbatim.append(
                {
                    "clause_text": item.clause_text,
                    "citation": res["citation"],
                }
            )

    accuracy, matrix = compute_metrics(y_true, y_pred)
    return {
        "prompt_version": payload.prompt_version,
        "total": len(payload.test_set),
        "accuracy": round(accuracy, 4),
        "labels": OUTCOMES,
        "confusion_matrix": matrix,
        "failure_count": len(failures),
        "failures": failures,
        "non_verbatim_count": len(non_verbatim),
        "non_verbatim_citations": non_verbatim,
    }


# ---------------------------------------------------------------------------
# Standalone FastAPI app (optional)
# ---------------------------------------------------------------------------
app = FastAPI(title="Week 5 — Claude Clause Classifier API")
app.include_router(router)
