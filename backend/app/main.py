import time
import uuid

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from supabase import create_client

from app.config import settings
from app.services.ai_parser import parse_ai_response
from app.services.ollama_service import analyze_image
from app.services.roast_card import generate_roast_card

app = FastAPI(title="RoastMyUI API", version="1.0.0")

# CORS middleware for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_CONTENT_TYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "image/svg+xml", "image/bmp", "image/tiff",
}
MAX_FILE_SIZE = settings.max_file_size_mb * 1024 * 1024


def get_supabase():
    """Create and return a Supabase client."""
    return create_client(settings.supabase_url, settings.supabase_service_key)


@app.get("/health")
async def health_check():
    return {"status": "ok", "ollama_model": settings.ollama_model}


@app.post("/api/upload")
async def upload_design(file: UploadFile = File(...)):
    """Upload a UI screenshot to Supabase Storage and register it in the database."""
    # Validate content type
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Must be an image file.",
        )

    # Read file content
    content = await file.read()
    file_size = len(content)

    # Validate file size
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File too large: {file_size / (1024 * 1024):.1f}MB. Maximum is {settings.max_file_size_mb}MB.",
        )

    if file_size == 0:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")

    supabase = get_supabase()

    # Generate unique filename
    ext = ""
    if file.filename:
        parts = file.filename.rsplit(".", 1)
        if len(parts) > 1:
            ext = f".{parts[1]}"
    storage_path = f"uploads/{uuid.uuid4()}{ext}"

    try:
        # Upload to Supabase Storage bucket "designs"
        supabase.storage.from_("designs").upload(
            path=storage_path,
            file=content,
            file_options={"content-type": file.content_type},
        )

        # Get public URL
        public_url = supabase.storage.from_("designs").get_public_url(storage_path)

        # Insert into designs table
        insert_data = {
            "image_url": public_url,
            "original_filename": file.filename,
            "file_size": file_size,
            "is_public": True,
        }
        result = supabase.table("designs").insert(insert_data).execute()

        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to save design record.")

        design = result.data[0]
        return {
            "design_id": design["id"],
            "image_url": design["image_url"],
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.post("/api/analyze/{design_id}")
async def analyze_design(
    design_id: str,
    mode: str = Query(default="brutal", regex="^(brutal|constructive|quick)$"),
):
    """Analyze a design using AI and store the review."""
    supabase = get_supabase()

    # Fetch the design
    try:
        result = supabase.table("designs").select("*").eq("id", design_id).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    if not result.data:
        raise HTTPException(status_code=404, detail="Design not found.")

    design = result.data[0]
    image_url = design["image_url"]

    # Call Ollama for analysis
    start_time = time.time()
    try:
        raw_response = await analyze_image(image_url, mode)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AI analysis failed: {str(e)}",
        )
    processing_time_ms = int((time.time() - start_time) * 1000)

    # Parse the AI response
    parsed = parse_ai_response(raw_response, mode)

    # Build review record
    review_data = {
        "design_id": design_id,
        "mode": mode,
        "overall_score": parsed["overall_score"],
        "grade": parsed["grade"],
        "roast_text": parsed["roast_text"],
        "analysis_text": parsed["analysis_text"],
        "category_scores": parsed["category_scores"],
        "positive_points": parsed["positive_points"],
        "negative_points": parsed["negative_points"],
        "suggestions": parsed["suggestions"],
        "ai_model": settings.ollama_model,
        "processing_time_ms": processing_time_ms,
    }

    try:
        # Insert review
        review_result = supabase.table("reviews").insert(review_data).execute()
        if not review_result.data:
            raise HTTPException(status_code=500, detail="Failed to save review.")

        review = review_result.data[0]

        # Insert into gallery
        gallery_data = {
            "review_id": review["id"],
            "featured": False,
        }
        supabase.table("gallery").insert(gallery_data).execute()

        # Return the full review object with design info
        review["image_url"] = image_url
        return review

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save review: {str(e)}")


@app.get("/api/reviews/{review_id}")
async def get_review(review_id: str):
    """Fetch a review with its associated design data."""
    supabase = get_supabase()

    try:
        result = (
            supabase.table("reviews")
            .select("*, designs(*)")
            .eq("id", review_id)
            .execute()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    if not result.data:
        raise HTTPException(status_code=404, detail="Review not found.")

    review = result.data[0]
    # Flatten design data
    design = review.pop("designs", {}) or {}
    review["image_url"] = design.get("image_url", "")
    review["original_filename"] = design.get("original_filename", "")
    return review


@app.get("/api/reviews/{review_id}/roast-card")
async def get_roast_card(review_id: str):
    """Generate and return a shareable roast card as a PNG image."""
    supabase = get_supabase()

    try:
        result = (
            supabase.table("reviews")
            .select("*")
            .eq("id", review_id)
            .execute()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    if not result.data:
        raise HTTPException(status_code=404, detail="Review not found.")

    review = result.data[0]

    try:
        png_bytes = generate_roast_card(review)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Card generation failed: {str(e)}")

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={
            "Content-Disposition": f'inline; filename="roast-card-{review_id}.png"',
            "Cache-Control": "public, max-age=3600",
        },
    )


@app.get("/api/gallery")
async def get_gallery(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    """Fetch gallery entries with their reviews."""
    supabase = get_supabase()

    try:
        result = (
            supabase.table("gallery")
            .select("*, reviews(*, designs(*))")
            .order("created_at", desc=True)
            .range(offset, offset + limit - 1)
            .execute()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    # Flatten the nested data for easier frontend consumption
    entries = []
    for item in result.data or []:
        review = item.get("reviews") or {}
        design = review.pop("designs", {}) or {}
        entry = {
            "gallery_id": item["id"],
            "share_count": item.get("share_count", 0),
            "featured": item.get("featured", False),
            "review": {
                **review,
                "image_url": design.get("image_url", ""),
                "original_filename": design.get("original_filename", ""),
            },
        }
        entries.append(entry)

    return {"items": entries, "limit": limit, "offset": offset}
