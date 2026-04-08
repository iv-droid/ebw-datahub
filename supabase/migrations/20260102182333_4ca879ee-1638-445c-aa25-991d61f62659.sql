-- Fix get_public_experts to use exact industry matching instead of loose ILIKE
-- This prevents "AI" from matching inside "fundraising" etc.
CREATE OR REPLACE FUNCTION public.get_public_experts(limit_count integer DEFAULT 50, offset_count integer DEFAULT 0, search_query text DEFAULT NULL::text, industry_filter text DEFAULT NULL::text)
 RETURNS TABLE(id uuid, user_id uuid, name text, title text, bio text, image_url text, primary_role text, badge_level text, belt_color text, location text, industry text, hourly_rate integer, rate_currency text, expertise text[], credentials text[], is_available boolean, rating numeric, sessions_completed integer, video_intro_url text, website_url text, is_ambassador boolean, show_pricing boolean, show_in_ambassador_directory boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    CASE WHEN e.show_pricing THEN e.hourly_rate ELSE NULL END as hourly_rate,
    e.rate_currency,
    e.expertise,
    e.credentials,
    e.is_available,
    e.rating,
    e.sessions_completed,
    e.video_intro_url,
    e.website_url,
    e.is_ambassador,
    e.show_pricing,
    e.show_in_ambassador_directory
  FROM experts e
  WHERE e.is_available = true
    AND (search_query IS NULL OR (
      e.name ILIKE '%' || search_query || '%' OR
      e.bio ILIKE '%' || search_query || '%' OR
      e.title ILIKE '%' || search_query || '%' OR
      search_query = ANY(e.expertise)
    ))
    AND (industry_filter IS NULL OR LOWER(e.industry) = LOWER(industry_filter))
  ORDER BY e.updated_at DESC NULLS LAST
  LIMIT limit_count
  OFFSET offset_count;
$function$