
-- Lab 6: Contextual Sponsor Matching Engine

-- =============================================
-- 1. PROPERTY LOCATION DATA
-- =============================================

ALTER TABLE public.properties
ADD COLUMN zip_code TEXT,
ADD COLUMN latitude NUMERIC(9,6),
ADD COLUMN longitude NUMERIC(9,6);

-- Validate property ZIP codes
ALTER TABLE public.properties
ADD CONSTRAINT properties_zip_check
CHECK (zip_code IS NULL OR zip_code ~ '^[0-9]{5}$');

-- Validate property coordinates
ALTER TABLE public.properties
ADD CONSTRAINT properties_latitude_check
CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90);

ALTER TABLE public.properties
ADD CONSTRAINT properties_longitude_check
CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180);


-- =============================================
-- 2. SPONSOR CAMPAIGN AND MATCHING DATA
-- =============================================

ALTER TABLE public.sponsors
ADD COLUMN campaign_start TIMESTAMPTZ,
ADD COLUMN campaign_end TIMESTAMPTZ,
ADD COLUMN target_zip TEXT,
ADD COLUMN placement TEXT,
ADD COLUMN radius_miles NUMERIC(6,2);

-- Validate placement types
ALTER TABLE public.sponsors
ADD CONSTRAINT sponsors_placement_check
CHECK (
    placement IS NULL
    OR placement IN ('homepage', 'property')
);

-- Validate sponsor ZIP codes
ALTER TABLE public.sponsors
ADD CONSTRAINT sponsors_zip_check
CHECK (
    target_zip IS NULL
    OR target_zip ~ '^[0-9]{5}$'
);

-- Validate radius
ALTER TABLE public.sponsors
ADD CONSTRAINT sponsors_radius_check
CHECK (
    radius_miles IS NULL
    OR radius_miles >= 0
);

-- Validate campaign dates
ALTER TABLE public.sponsors
ADD CONSTRAINT sponsors_campaign_dates_check
CHECK (
    campaign_start IS NULL
    OR campaign_end IS NULL
    OR campaign_end > campaign_start
);


-- =============================================
-- 3. MATCHING INDEXES
-- =============================================

CREATE INDEX idx_sponsors_matching
ON public.sponsors (
    active_status,
    placement,
    target_zip
);

CREATE INDEX idx_properties_location
ON public.properties (
    zip_code
);


-- =============================================
-- 4. SPONSOR COORDINATES AND PRIORITY
-- =============================================

ALTER TABLE public.sponsors
ADD COLUMN target_latitude NUMERIC(9,6),
ADD COLUMN target_longitude NUMERIC(9,6),
ADD COLUMN priority INTEGER NOT NULL DEFAULT 0;

-- Validate sponsor coordinates
ALTER TABLE public.sponsors
ADD CONSTRAINT sponsors_latitude_check
CHECK (
    target_latitude IS NULL
    OR target_latitude BETWEEN -90 AND 90
);

ALTER TABLE public.sponsors
ADD CONSTRAINT sponsors_longitude_check
CHECK (
    target_longitude IS NULL
    OR target_longitude BETWEEN -180 AND 180
);


-- =============================================
-- 5. SPONSOR IMPRESSION TRACKING
-- =============================================

CREATE TABLE public.sponsor_impressions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sponsor_id UUID NOT NULL
        REFERENCES public.sponsors(id) ON DELETE CASCADE,
    placement TEXT NOT NULL,
    page_context TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT sponsor_impressions_placement_check
    CHECK (placement IN ('homepage', 'property'))
);

ALTER TABLE public.sponsor_impressions
ENABLE ROW LEVEL SECURITY;
