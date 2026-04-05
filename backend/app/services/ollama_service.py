import base64
import httpx

from app.config import settings

BRUTAL_PROMPT = """You are a savage, brutally honest UI/UX critic known for your hilarious roasts.
Look at this UI screenshot and absolutely DESTROY it with the most creative, funny, meme-worthy roast you can think of.
Be specific about what's wrong. Reference actual UI elements you see. Make it hurt but make it funny.

You MUST format your response EXACTLY like this:

Score: X/100
Grade: [one of: fire, good, okay, needs_help, disaster]
Roast: [Your savage, hilarious roast text. Multiple sentences. Be creative and brutal.]
Positives:
- [something genuinely good, if anything]
- [another positive, be fair]
Negatives:
- [a brutally honest negative]
- [another brutal negative]
- [keep going if needed]"""

CONSTRUCTIVE_PROMPT = """You are a senior UX designer and design system expert performing a professional design review.
Analyze this UI screenshot thoroughly and provide detailed, actionable feedback.
Be specific about what works and what doesn't. Reference actual UI elements you see.

You MUST format your response EXACTLY like this:

Score: X/100
Grade: [one of: fire, good, okay, needs_help, disaster]
Analysis: [Detailed professional analysis covering visual design, usability, accessibility, and overall UX. Multiple paragraphs.]
Category Scores: {"visual_hierarchy": X, "typography": X, "color_theory": X, "layout_spacing": X, "usability": X, "accessibility": X}
(Each category score should be 1-10)
Positives:
- [specific positive with explanation]
- [another positive]
Negatives:
- [specific issue with explanation]
- [another issue]
Suggestions:
- [actionable suggestion 1]
- [actionable suggestion 2]
- [actionable suggestion 3]"""

QUICK_PROMPT = """You are a sharp-witted UI critic. Give a quick 3-sentence take on this UI screenshot.
Be honest, specific, and a little snarky.

You MUST format your response EXACTLY like this:

Score: X/100
Grade: [one of: fire, good, okay, needs_help, disaster]
Roast: [Exactly 3 sentences. Quick, punchy, honest.]"""

MODE_PROMPTS = {
    "brutal": BRUTAL_PROMPT,
    "constructive": CONSTRUCTIVE_PROMPT,
    "quick": QUICK_PROMPT,
}


async def download_image_as_base64(image_url: str) -> str:
    """Download an image from URL and return as base64 string."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(image_url)
        response.raise_for_status()
        return base64.b64encode(response.content).decode("utf-8")


async def analyze_image(image_url: str, mode: str = "brutal") -> str:
    """
    Send an image to Ollama for analysis and return the raw response text.

    Args:
        image_url: Public URL of the image to analyze.
        mode: One of 'brutal', 'constructive', 'quick'.

    Returns:
        Raw AI response text.

    Raises:
        httpx.HTTPStatusError: If the Ollama API returns an error.
        ValueError: If mode is invalid.
    """
    if mode not in MODE_PROMPTS:
        raise ValueError(f"Invalid mode: {mode}. Must be one of: {list(MODE_PROMPTS.keys())}")

    prompt = MODE_PROMPTS[mode]
    image_b64 = await download_image_as_base64(image_url)

    payload = {
        "model": settings.ollama_model,
        "prompt": prompt,
        "images": [image_b64],
        "stream": False,
        "options": {
            "temperature": 0.8,
            "num_predict": 2048,
        },
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{settings.ollama_url}/api/generate",
            json=payload,
        )
        response.raise_for_status()
        data = response.json()
        return data.get("response", "")
