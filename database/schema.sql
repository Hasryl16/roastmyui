-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Designs table
CREATE TABLE IF NOT EXISTS designs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    original_filename TEXT,
    file_size INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_public BOOLEAN DEFAULT TRUE
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    design_id UUID REFERENCES designs(id) ON DELETE CASCADE,
    mode TEXT CHECK (mode IN ('brutal', 'constructive', 'quick')),
    overall_score INTEGER CHECK (overall_score BETWEEN 0 AND 100),
    grade TEXT CHECK (grade IN ('fire', 'good', 'okay', 'needs_help', 'disaster')),
    roast_text TEXT,
    analysis_text TEXT,
    category_scores JSONB,
    positive_points TEXT[],
    negative_points TEXT[],
    suggestions TEXT[],
    ai_model TEXT DEFAULT 'kimi-k2.5:cloud',
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Gallery table
CREATE TABLE IF NOT EXISTS gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
    share_count INTEGER DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_reviews_design_id ON reviews(design_id);
CREATE INDEX IF NOT EXISTS idx_gallery_review_id ON gallery(review_id);
CREATE INDEX IF NOT EXISTS idx_gallery_featured ON gallery(featured);
CREATE INDEX IF NOT EXISTS idx_designs_created_at ON designs(created_at DESC);
