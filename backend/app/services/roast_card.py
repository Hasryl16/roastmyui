import io
import textwrap
from typing import Any

from PIL import Image, ImageDraw, ImageFont


# Color constants
BG_COLOR = (17, 24, 39)          # gray-900 #111827
CARD_BG = (31, 41, 55)           # gray-800
ORANGE = (249, 115, 22)          # orange-500
ORANGE_DARK = (194, 65, 12)      # orange-700
RED = (239, 68, 68)              # red-500
GREEN = (34, 197, 94)            # green-500
YELLOW = (234, 179, 8)           # yellow-500
WHITE = (255, 255, 255)
GRAY_300 = (209, 213, 219)
GRAY_400 = (156, 163, 175)
GRAY_500 = (107, 114, 128)

GRADE_COLORS = {
    "fire": (249, 115, 22),
    "good": (34, 197, 94),
    "okay": (234, 179, 8),
    "needs_help": (249, 115, 22),
    "disaster": (239, 68, 68),
}

GRADE_LABELS = {
    "fire": "FIRE",
    "good": "GOOD",
    "okay": "OKAY",
    "needs_help": "NEEDS HELP",
    "disaster": "DISASTER",
}

CATEGORY_LABELS = {
    "visual_hierarchy": "Visual Hierarchy",
    "typography": "Typography",
    "color_theory": "Color Theory",
    "layout_spacing": "Layout & Spacing",
    "usability": "Usability",
    "accessibility": "Accessibility",
}


def _get_font(size: int) -> ImageFont.FreeTypeFont:
    """Get a font, falling back to default if system fonts unavailable."""
    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf",
        "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/TTF/DejaVuSans.ttf",
    ]
    for path in font_paths:
        try:
            return ImageFont.truetype(path, size)
        except (OSError, IOError):
            continue
    return ImageFont.load_default()


def _get_regular_font(size: int) -> ImageFont.FreeTypeFont:
    """Get a regular weight font."""
    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf",
        "/usr/share/fonts/TTF/DejaVuSans.ttf",
    ]
    for path in font_paths:
        try:
            return ImageFont.truetype(path, size)
        except (OSError, IOError):
            continue
    return ImageFont.load_default()


def generate_roast_card(review: dict[str, Any]) -> bytes:
    """
    Generate a shareable roast card as a PNG image.

    Args:
        review: Dictionary containing review data with keys like
                overall_score, grade, roast_text, category_scores.

    Returns:
        PNG image bytes.
    """
    width = 800
    height = 520
    img = Image.new("RGB", (width, height), BG_COLOR)
    draw = ImageDraw.Draw(img)

    # Fonts
    title_font = _get_font(28)
    score_font = _get_font(64)
    grade_font = _get_font(22)
    body_font = _get_regular_font(16)
    label_font = _get_regular_font(13)
    small_font = _get_regular_font(11)

    # -- Header gradient bar --
    for y in range(0, 80):
        ratio = y / 80
        r = int(ORANGE[0] * (1 - ratio) + ORANGE_DARK[0] * ratio)
        g = int(ORANGE[1] * (1 - ratio) + ORANGE_DARK[1] * ratio)
        b = int(ORANGE[2] * (1 - ratio) + ORANGE_DARK[2] * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Title text
    draw.text((30, 22), "RoastMyUI", fill=WHITE, font=title_font)
    draw.text((220, 30), "AI Design Roaster", fill=(255, 255, 255, 180), font=label_font)

    # -- Score section --
    score = review.get("overall_score", 0)
    grade = review.get("grade", "okay")
    grade_color = GRADE_COLORS.get(grade, GRAY_400)

    # Score display
    score_text = f"{score}/100"
    draw.text((40, 100), score_text, fill=WHITE, font=score_font)

    # Grade badge
    grade_label = GRADE_LABELS.get(grade, grade.upper())
    badge_x = 40
    badge_y = 180
    bbox = draw.textbbox((0, 0), grade_label, font=grade_font)
    badge_w = bbox[2] - bbox[0] + 24
    badge_h = bbox[3] - bbox[1] + 12

    # Draw rounded rectangle for badge
    draw.rounded_rectangle(
        [(badge_x, badge_y), (badge_x + badge_w, badge_y + badge_h)],
        radius=6,
        fill=grade_color,
    )
    draw.text((badge_x + 12, badge_y + 4), grade_label, fill=WHITE, font=grade_font)

    # -- Roast text --
    roast_text = review.get("roast_text") or review.get("analysis_text") or "No roast available."
    # Wrap and truncate to 2 lines
    wrapped = textwrap.wrap(roast_text, width=80)
    display_lines = wrapped[:2]
    if len(wrapped) > 2:
        display_lines[1] = display_lines[1][:75] + "..."

    y_offset = 230
    for line in display_lines:
        draw.text((40, y_offset), line, fill=GRAY_300, font=body_font)
        y_offset += 24

    # -- Category score bars (if available) --
    category_scores = review.get("category_scores")
    if category_scores and isinstance(category_scores, dict):
        bar_y = 300
        bar_x_start = 40
        bar_width = 300
        bar_height = 14

        for key, value in list(category_scores.items())[:6]:
            label = CATEGORY_LABELS.get(key, key.replace("_", " ").title())
            score_val = max(1, min(10, int(value)))

            # Bar color based on score
            if score_val < 4:
                bar_color = RED
            elif score_val < 7:
                bar_color = YELLOW
            else:
                bar_color = GREEN

            # Label
            draw.text((bar_x_start, bar_y), label, fill=GRAY_400, font=small_font)
            # Score number
            draw.text(
                (bar_x_start + bar_width + 10, bar_y),
                f"{score_val}/10",
                fill=GRAY_400,
                font=small_font,
            )

            bar_y += 16
            # Background bar
            draw.rounded_rectangle(
                [(bar_x_start, bar_y), (bar_x_start + bar_width, bar_y + bar_height)],
                radius=3,
                fill=GRAY_500,
            )
            # Filled portion
            filled_width = int(bar_width * score_val / 10)
            if filled_width > 6:
                draw.rounded_rectangle(
                    [(bar_x_start, bar_y), (bar_x_start + filled_width, bar_y + bar_height)],
                    radius=3,
                    fill=bar_color,
                )
            bar_y += bar_height + 10

    # -- Footer --
    draw.text(
        (40, height - 40),
        "roastmyui.app  |  Get your UI roasted by AI",
        fill=GRAY_500,
        font=small_font,
    )

    # -- Right side: mode indicator --
    mode = review.get("mode", "brutal")
    mode_text = f"Mode: {mode.upper()}"
    draw.text((width - 180, 100), mode_text, fill=GRAY_400, font=label_font)

    # Processing time
    proc_time = review.get("processing_time_ms")
    if proc_time:
        time_text = f"Analyzed in {proc_time / 1000:.1f}s"
        draw.text((width - 180, 120), time_text, fill=GRAY_500, font=small_font)

    # Convert to PNG bytes
    buffer = io.BytesIO()
    img.save(buffer, format="PNG", optimize=True)
    buffer.seek(0)
    return buffer.getvalue()
