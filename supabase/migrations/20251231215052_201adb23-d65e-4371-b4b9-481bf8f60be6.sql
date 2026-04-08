-- Create a public-safe function to fetch experts without sensitive data
-- This replaces direct table access for public browsing

CREATE OR REPLACE FUNCTION public.get_public_experts(
  limit_count integer DEFAULT 50,
  offset_count integer DEFAULT 0,
  search_query text DEFAULT NULL,
  industry_filter text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  name text,
  title text,
  bio text,
  image_url text,
  primary_role text,
  badge_level text,
  belt_color text,
  location text,
  industry text,
  hourly_rate integer,
  rate_currency text,
  expertise text[],
  credentials text[],
  is_available boolean,
  rating numeric,
  sessions_completed integer,
  video_intro_url text,
  website_url text,
  is_ambassador boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    e.id,
    e.user_id,
    e.name,
    e.title,
    e.bio,
    e.image_url,
    e.primary_role,
    e.badge_level,
    e.belt_color,
    e.location,
    e.industry,
    e.hourly_rate,
    e.rate_currency,
    e.expertise,
    e.credentials,
    e.is_available,
    e.rating,
    e.sessions_completed,
    e.video_intro_url,
    e.website_url,
    e.is_ambassador
  FROM experts e
  WHERE e.is_available = true
    AND (search_query IS NULL OR (
      e.name ILIKE '%' || search_query || '%' OR
      e.bio ILIKE '%' || search_query || '%' OR
      e.title ILIKE '%' || search_query || '%' OR
      search_query = ANY(e.expertise)
    ))
    AND (industry_filter IS NULL OR e.industry ILIKE '%' || industry_filter || '%')
  ORDER BY e.updated_at DESC NULLS LAST
  LIMIT limit_count
  OFFSET offset_count;
$$;

-- Grant execute to anon and authenticated for public access
GRANT EXECUTE ON FUNCTION public.get_public_experts TO anon;
GRANT EXECUTE ON FUNCTION public.get_public_experts TO authenticated;

-- Add comment for documentation
COMMENT ON FUNCTION public.get_public_experts IS 'Returns public-safe expert data without emails or Stripe IDs. Use this for public browsing on ONE Board.';
