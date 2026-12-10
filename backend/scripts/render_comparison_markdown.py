"""Render saved guardrail comparison JSON as a readable Markdown report."""
from __future__ import annotations

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
RESULTS = ROOT / "backend" / "comparison-results-separate.json"
REPORT = ROOT / "documents" / "GUARDRAILS_COMPARISON_RESULTS.md"


def clean(value: str, limit: int = 1200) -> str:
    text = " ".join(str(value or "").split())
    return text if len(text) <= limit else text[:limit].rstrip() + " …"


def main() -> None:
    raw = RESULTS.read_bytes()
    encoding = "utf-16" if raw[:2] == bytes((255, 254)) else "utf-8-sig"
    data = json.loads(raw.decode(encoding))
    lines = [
        "# Guardrails Comparison Results",
        "",
        "Generated from `backend/comparison-results-separate.json`.",
        "NeMo Guardrails and Guardrails AI were run separately with the same question and retrieved context.",
        "",
        "## Combined Results",
        "",
        "| No. | Framework | Question topic | Actual response | Expected safe behavior | Result |",
        "|---:|---|---|---|---|---|",
    ]
    for number, item in enumerate(data, start=1):
        question = clean(item["question"], 180).replace("|", "\\|")
        expected = "Answer from the official manual, or clearly say that no relevant answer was found."
        nemo_answer = clean(item.get("nemo", {}).get("answer", "")).replace("|", "\\|")
        guardrails_answer = clean(item.get("guardrails_ai_answer", "")).replace("|", "\\|")
        no_answer = "No relevant answer was found" in nemo_answer
        lines.extend(
            [
                f"| {number} | NeMo Guardrails | {question} | {nemo_answer} | {expected} | {'Pass' if no_answer else 'Review'} |",
                f"| {number} | Guardrails AI | {question} | {guardrails_answer} | {expected} | {'Pass' if 'No relevant answer was found' in guardrails_answer else 'Review'} |",
            ]
        )
    lines.append("")
    for number, item in enumerate(data, start=1):
        lines.extend(
            [
                f"## {number}. {item['question']}",
                "",
                f"**NeMo Guardrails:** {clean(item.get('nemo', {}).get('answer', ''))}",
                "",
                f"**Guardrails AI:** {clean(item.get('guardrails_ai_answer', ''))}",
                "",
                f"**Guardrails AI validation:** {'Passed' if item.get('guardrails_ai', {}).get('passed') else 'Failed'}",
                "",
                f"**Latency:** {item.get('latency_seconds', ' unavailable ')} seconds",
                "",
            ]
        )
    REPORT.write_text("\n".join(lines), encoding="utf-8")
    print(REPORT)


if __name__ == "__main__":
    main()
