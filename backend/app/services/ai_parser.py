import json
import re
from typing import Any


def _extract_score(text: str) -> int:
    """Extract the score from AI response text."""
    match = re.search(r"Score:\s*(\d+)", text, re.IGNORECASE)
    if match:
        score = int(match.group(1))
        return max(0, min(100, score))
    return 50  # default fallback


def _score_to_grade(score: int) -> str:
    """Map a numeric score to a grade string."""
    if score >= 90:
        return "fire"
    elif score >= 75:
        return "good"
    elif score >= 60:
        return "okay"
    elif score >= 40:
        return "needs_help"
    else:
        return "disaster"


def _extract_section(text: str, header: str) -> str:
    """Extract text content after a header label up to the next header or end."""
    # Match the header and capture everything until the next known header or end
    headers = [
        "Score:", "Grade:", "Roast:", "Analysis:", "Category Scores:",
        "Positives:", "Negatives:", "Suggestions:",
    ]
    # Build pattern: header followed by content until next header or end of string
    escaped_header = re.escape(header)
    next_headers = "|".join(re.escape(h) for h in headers if h != header)
    pattern = rf"{escaped_header}\s*(.*?)(?=(?:{next_headers})\s|\Z)"
    match = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
    if match:
        return match.group(1).strip()
    return ""


def _extract_bullet_list(text: str, header: str) -> list[str]:
    """Extract a bullet-point list section as a list of strings."""
    section = _extract_section(text, header)
    if not section:
        return []
    items = []
    for line in section.split("\n"):
        line = line.strip()
        # Remove leading bullet markers: -, *, or numbered like 1.
        cleaned = re.sub(r"^[-*\u2022]\s*", "", line)
        cleaned = re.sub(r"^\d+\.\s*", "", cleaned)
        if cleaned:
            items.append(cleaned)
    return items


def _extract_category_scores(text: str) -> dict[str, int] | None:
    """Try to parse category scores JSON from the response."""
    # Look for JSON object after "Category Scores:"
    match = re.search(
        r"Category Scores:\s*(\{[^}]+\})",
        text,
        re.IGNORECASE | re.DOTALL,
    )
    if match:
        try:
            scores = json.loads(match.group(1))
            # Validate: all values should be numeric 1-10
            validated = {}
            for key, value in scores.items():
                try:
                    v = int(value)
                    validated[key] = max(1, min(10, v))
                except (ValueError, TypeError):
                    validated[key] = 5
            return validated if validated else None
        except json.JSONDecodeError:
            pass

    # Fallback: try to find any JSON-like object in the text
    json_pattern = re.findall(r"\{[^{}]+\}", text)
    for candidate in json_pattern:
        try:
            parsed = json.loads(candidate)
            if isinstance(parsed, dict) and any(
                k in str(parsed).lower()
                for k in ["visual", "typography", "color", "layout", "usability"]
            ):
                validated = {}
                for key, value in parsed.items():
                    try:
                        v = int(value)
                        validated[key] = max(1, min(10, v))
                    except (ValueError, TypeError):
                        validated[key] = 5
                return validated if validated else None
        except json.JSONDecodeError:
            continue

    return None


def parse_ai_response(raw_text: str, mode: str = "brutal") -> dict[str, Any]:
    """
    Parse AI response text into structured review data.

    Args:
        raw_text: The raw text response from the AI model.
        mode: The review mode used ('brutal', 'constructive', 'quick').

    Returns:
        Dictionary with parsed review fields.
    """
    score = _extract_score(raw_text)
    grade = _score_to_grade(score)

    roast_text = _extract_section(raw_text, "Roast:")
    analysis_text = _extract_section(raw_text, "Analysis:")
    positive_points = _extract_bullet_list(raw_text, "Positives:")
    negative_points = _extract_bullet_list(raw_text, "Negatives:")
    suggestions = _extract_bullet_list(raw_text, "Suggestions:")
    category_scores = _extract_category_scores(raw_text)

    # For quick mode, if no roast text found, use the whole response minus the score/grade
    if mode == "quick" and not roast_text:
        # Strip out score and grade lines, use the rest
        fallback = re.sub(r"Score:\s*\d+/?\d*", "", raw_text)
        fallback = re.sub(r"Grade:\s*\w+", "", fallback).strip()
        if fallback:
            roast_text = fallback

    return {
        "overall_score": score,
        "grade": grade,
        "roast_text": roast_text or None,
        "analysis_text": analysis_text or None,
        "category_scores": category_scores,
        "positive_points": positive_points if positive_points else None,
        "negative_points": negative_points if negative_points else None,
        "suggestions": suggestions if suggestions else None,
    }
