r"""Week 5 evaluation script: score the Claude clause classifier against 20 hand labels.

Usage:
    .\.venv\Scripts\python.exe -m fazeel.backend.evaluate_classifier --prompt baseline
    .\.venv\Scripts\python.exe -m fazeel.backend.evaluate_classifier --prompt detailed
"""

import argparse
import sys

from fazeel.backend.clause_classifier_api import (
    OUTCOMES,
    classify_clause,
    compute_metrics,
)

# 20 starter hand-labelled clause examples (5 per outcome)
DEFAULT_TEST_SET: list[tuple[str, str]] = [
    # no_restriction_found (5)
    ("No location requirement is stated for service delivery.", "no_restriction_found"),
    ("This section describes the project background and objectives.", "no_restriction_found"),
    ("Invoices must be submitted monthly in PDF format.", "no_restriction_found"),
    ("The contractor shall provide a dedicated account manager.", "no_restriction_found"),
    ("Support hours are Monday to Friday, 09:00 to 17:00 GMT.", "no_restriction_found"),
    # disclosure_only (5)
    ("The supplier shall disclose the countries where subcontractors operate.", "disclosure_only"),
    ("Bidders must state in their proposal where project data will be hosted.", "disclosure_only"),
    ("The contractor must notify the authority prior to moving workloads to another region.", "disclosure_only"),
    ("We may disclose subcontractors' locations as part of the security schedule.", "disclosure_only"),
    ("The supplier shall maintain an up-to-date list of all overseas processing locations.", "disclosure_only"),
    # onshore_data_offshore_dev_possible (5)
    ("Development may be offshore, data stays onshore.", "onshore_data_offshore_dev_possible"),
    (
        "The supplier shall store all personal data within the UK. "
        "Development may be performed offshore provided no personal data is accessed.",
        "onshore_data_offshore_dev_possible",
    ),
    (
        "Production databases must remain in the United Kingdom; however, "
        "software engineering teams located abroad may build and test using synthetic data.",
        "onshore_data_offshore_dev_possible",
    ),
    (
        "All customer records shall be hosted onshore, while remote coding support "
        "outside the UK is permitted under NDA.",
        "onshore_data_offshore_dev_possible",
    ),
    (
        "Data residency is restricted to UK data centres, though offshore "
        "maintenance without direct access to live data is allowed.",
        "onshore_data_offshore_dev_possible",
    ),
    # hard_bar (5)
    ("All data must remain in the UK.", "hard_bar"),
    ("Offshore development and offshore hosting are strictly prohibited.", "hard_bar"),
    ("No personal data or source code may be accessed, processed, or stored outside the UK.", "hard_bar"),
    ("All supplier personnel delivering this contract must be physically located in the United Kingdom.", "hard_bar"),
    ("Under no circumstances shall work be subcontracted or performed outside Great Britain.", "hard_bar"),
]


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate the Week 5 clause classifier.")
    parser.add_argument(
        "--prompt",
        choices=["baseline", "detailed"],
        default="detailed",
        help="System prompt version to evaluate (default: detailed).",
    )
    args = parser.parse_args()

    y_true: list[str] = []
    y_pred: list[str] = []
    failures: list[tuple[str, str, str, str]] = []
    non_verbatim: list[tuple[str, str]] = []

    for clause, truth in DEFAULT_TEST_SET:
        try:
            result = classify_clause(clause, prompt_version=args.prompt)
        except Exception as exc:
            print(f"ERROR: {exc}", file=sys.stderr)
            sys.exit(1)

        pred = result["outcome"]
        y_true.append(truth)
        y_pred.append(pred)

        if pred != truth:
            failures.append((clause, truth, pred, result.get("citation", "")))
        if not result.get("citation_is_verbatim"):
            non_verbatim.append((clause, result.get("citation", "")))

    accuracy, matrix = compute_metrics(y_true, y_pred)

    print(f"prompt_version: {args.prompt}")
    print(f"accuracy: {accuracy:.4f} ({sum(t == p for t, p in zip(y_true, y_pred))}/{len(y_true)})")
    print("labels:", OUTCOMES)
    print("confusion_matrix:")
    for label, row in zip(OUTCOMES, matrix):
        print(f"  {label:34s} {row}")

    for clause, truth, pred, citation in failures:
        print("MISS:", (clause, truth, pred, citation))

    for clause, citation in non_verbatim:
        print("NON-VERBATIM CITATION:", (clause, citation))


if __name__ == "__main__":
    main()
