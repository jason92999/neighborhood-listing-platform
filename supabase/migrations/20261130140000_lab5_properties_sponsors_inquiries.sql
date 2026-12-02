
-- Lab 5: Properties, Sponsors, Property Sponsors, and Inquiries
-- Existing exam tables and policies are intentionally preserved.

-- =====================================================
-- 1. PROPERTIES
-- =====================================================

CREATE TABLE public.properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    title TEXT NOT NULL CHECK (char_length(trim(title)) >= 5),
    address TEXT NOT NULL CHECK (char_length(trim(address)) >= 5),
    property_type TEXT NOT NULL
        CHECK (property_type IN ('single-family', 'condo', 'townhouse')),
    price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
    bedrooms INTEGER NOT NULL CHECK (bedrooms >= 0),
    bathrooms NUMERIC(4, 1) NOT NULL CHECK (bathrooms >= 0),
    sqft INTEGER NOT NULL CHECK (sqft > 0),
    image_url TEXT,
    image_alt TEXT,
    status TEXT NOT NULL DEFAULT 'unapproved'
        CHECK (status IN ('unapproved', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 2. SPONSORS
-- =====================================================

CREATE TABLE public.sponsors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_name TEXT NOT NULL CHECK (char_length(trim(business_name)) >= 2),
    description TEXT NOT NULL CHECK (char_length(trim(description)) >= 5),
    image_url TEXT,
    image_alt TEXT,
    link_url TEXT,
    active_status BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 3. PROPERTY SPONSORS
-- =====================================================

CREATE TABLE public.property_sponsors (
    property_id UUID NOT NULL
        REFERENCES public.properties(id) ON DELETE CASCADE,
    sponsor_id UUID NOT NULL
        REFERENCES public.sponsors(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (property_id, sponsor_id)
);

-- =====================================================
-- 4. INQUIRIES
-- =====================================================

CREATE TABLE public.inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL
        REFERENCES public.properties(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE RESTRICT,
    message TEXT NOT NULL CHECK (char_length(trim(message)) >= 10),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 5. INDEXES
-- =====================================================

CREATE INDEX idx_properties_owner_id
    ON public.properties(owner_id);

CREATE INDEX idx_properties_status
    ON public.properties(status);

CREATE INDEX idx_sponsors_active_status
    ON public.sponsors(active_status);

CREATE INDEX idx_property_sponsors_sponsor_id
    ON public.property_sponsors(sponsor_id);

CREATE INDEX idx_inquiries_property_id
    ON public.inquiries(property_id);

CREATE INDEX idx_inquiries_user_id
    ON public.inquiries(user_id);

-- =====================================================
-- 6. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 7. PROPERTIES POLICIES
-- =====================================================

-- Public users can read approved properties.
CREATE POLICY "Public can read approved properties"
ON public.properties
FOR SELECT
TO anon, authenticated
USING (status = 'approved');

-- Owners can read their own properties, including unapproved ones.
CREATE POLICY "Owners can read their own properties"
ON public.properties
FOR SELECT
TO authenticated
USING (owner_id = auth.uid());

-- Authenticated users can submit properties only as themselves.
-- New properties must remain unapproved.
CREATE POLICY "Owners can submit unapproved properties"
ON public.properties
FOR INSERT
TO authenticated
WITH CHECK (
    owner_id = auth.uid()
    AND status = 'unapproved'
);

-- Owners can update only their own unapproved properties.
-- They cannot change the owner or approve their own property.
CREATE POLICY "Owners can update their own unapproved properties"
ON public.properties
FOR UPDATE
TO authenticated
USING (
    owner_id = auth.uid()
    AND status = 'unapproved'
)
WITH CHECK (
    owner_id = auth.uid()
    AND status = 'unapproved'
);

-- Owners can delete only their own unapproved properties.
CREATE POLICY "Owners can delete their own unapproved properties"
ON public.properties
FOR DELETE
TO authenticated
USING (
    owner_id = auth.uid()
    AND status = 'unapproved'
);

-- =====================================================
-- 8. SPONSORS POLICIES
-- =====================================================

-- Public users can read active sponsors.
CREATE POLICY "Public can read active sponsors"
ON public.sponsors
FOR SELECT
TO anon, authenticated
USING (active_status = true);

-- No client-side sponsor INSERT, UPDATE, or DELETE policies.
-- Administrative sponsor management must use server-side
-- authorization and a protected service-role client.

-- =====================================================
-- 9. PROPERTY SPONSORS POLICIES
-- =====================================================

-- Public users can see sponsor links only when both the
-- property is approved and the sponsor is active.
CREATE POLICY "Public can read approved property sponsor links"
ON public.property_sponsors
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.properties p
        WHERE p.id = property_sponsors.property_id
          AND p.status = 'approved'
    )
    AND EXISTS (
        SELECT 1
        FROM public.sponsors s
        WHERE s.id = property_sponsors.sponsor_id
          AND s.active_status = true
    )
);

-- No client-side INSERT, UPDATE, or DELETE policies.
-- Sponsor assignments are managed through authorized
-- server-side administrative operations.

-- =====================================================
-- 10. INQUIRIES POLICIES
-- =====================================================

-- A signed-in user can submit an inquiry for an approved property.
CREATE POLICY "Users can submit inquiries for approved properties"
ON public.inquiries
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.properties p
        WHERE p.id = inquiries.property_id
          AND p.status = 'approved'
    )
);

-- Inquiry senders and the owners of the related properties
-- can read the inquiry.
CREATE POLICY "Senders and property owners can read inquiries"
ON public.inquiries
FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
    OR EXISTS (
        SELECT 1
        FROM public.properties p
        WHERE p.id = inquiries.property_id
          AND p.owner_id = auth.uid()
    )
);

-- No client-side UPDATE or DELETE policies.
-- Administrative access must be authorized server-side.

-- =====================================================
-- 11. TABLE PERMISSIONS
-- =====================================================

GRANT SELECT ON public.properties TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.properties TO authenticated;

GRANT SELECT ON public.sponsors TO anon, authenticated;

GRANT SELECT ON public.property_sponsors TO anon, authenticated;

GRANT SELECT, INSERT ON public.inquiries TO authenticated;

-- Additional security: anonymous users cannot access inquiries.
REVOKE ALL ON TABLE public.inquiries FROM anon;
