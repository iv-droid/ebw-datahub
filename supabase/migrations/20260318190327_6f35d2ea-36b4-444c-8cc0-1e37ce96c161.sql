-- Canonical profile state fields on network_profiles (single source of truth)
ALTER TABLE public.network_profiles
  ADD COLUMN IF NOT EXISTS extracted_belt_color text,
  ADD COLUMN IF NOT EXISTS extracted_badge_level text,
  ADD COLUMN IF NOT EXISTS effective_belt_color belt_color,
  ADD COLUMN IF NOT EXISTS effective_badge_level badge_level,
  ADD COLUMN IF NOT EXISTS badge_source text NOT NULL DEFAULT 'default',
  ADD COLUMN IF NOT EXISTS site_version_a_with_photo jsonb,
  ADD COLUMN IF NOT EXISTS site_version_b_no_photo jsonb,
  ADD COLUMN IF NOT EXISTS preferred_site_version text NOT NULL DEFAULT 'A',
  ADD COLUMN IF NOT EXISTS has_photo boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS photo_url text,
  ADD COLUMN IF NOT EXISTS page_generation_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS wallet_ready boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS profile_ready boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS page_ready boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS canonical_assessment_id uuid,
  ADD COLUMN IF NOT EXISTS canonical_assessment_source text,
  ADD COLUMN IF NOT EXISTS canonical_assessment_updated_at timestamptz;

CREATE OR REPLACE FUNCTION public.map_belt_to_badge_level(_belt text)
RETURNS badge_level
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE lower(coalesce(_belt, ''))
    WHEN 'white' THEN 'emerging'::badge_level
    WHEN 'yellow' THEN 'rising'::badge_level
    WHEN 'orange' THEN 'established'::badge_level
    WHEN 'green' THEN 'leading'::badge_level
    WHEN 'blue' THEN 'visionary'::badge_level
    WHEN 'purple' THEN 'pioneer'::badge_level
    WHEN 'black' THEN 'trailblazer'::badge_level
    ELSE 'emerging'::badge_level
  END;
$$;

CREATE OR REPLACE FUNCTION public.map_badge_level_to_belt(_badge text)
RETURNS belt_color
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE lower(coalesce(_badge, ''))
    WHEN 'emerging' THEN 'white'::belt_color
    WHEN 'rising' THEN 'yellow'::belt_color
    WHEN 'growing' THEN 'yellow'::belt_color
    WHEN 'established' THEN 'orange'::belt_color
    WHEN 'owning' THEN 'orange'::belt_color
    WHEN 'leading' THEN 'green'::belt_color
    WHEN 'agency' THEN 'green'::belt_color
    WHEN 'visionary' THEN 'blue'::belt_color
    WHEN 'deal_maker' THEN 'blue'::belt_color
    WHEN 'deal_making' THEN 'blue'::belt_color
    WHEN 'pioneer' THEN 'purple'::belt_color
    WHEN 'scaling' THEN 'purple'::belt_color
    WHEN 'trailblazer' THEN 'black'::belt_color
    WHEN 'proven' THEN 'black'::belt_color
    ELSE 'white'::belt_color
  END;
$$;

CREATE OR REPLACE FUNCTION public.compute_effective_badge(
  _reviewed_belt text,
  _reviewed_badge text,
  _extracted_belt text,
  _extracted_badge text
)
RETURNS TABLE (
  effective_belt_color belt_color,
  effective_badge_level badge_level,
  badge_source text
)
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_reviewed_belt text := lower(trim(coalesce(_reviewed_belt, '')));
  v_reviewed_badge text := lower(trim(coalesce(_reviewed_badge, '')));
  v_extracted_belt text := lower(trim(coalesce(_extracted_belt, '')));
  v_extracted_badge text := lower(trim(coalesce(_extracted_badge, '')));
  v_belt belt_color;
  v_badge badge_level;
BEGIN
  IF v_reviewed_belt IN ('white','yellow','orange','green','blue','purple','black')
     OR v_reviewed_badge IN ('emerging','rising','established','leading','visionary','pioneer','trailblazer','growing','owning','deal_maker','agency','proven','deal_making','scaling') THEN
    v_belt := CASE
      WHEN v_reviewed_belt IN ('white','yellow','orange','green','blue','purple','black')
        THEN v_reviewed_belt::belt_color
      ELSE public.map_badge_level_to_belt(v_reviewed_badge)
    END;
    v_badge := CASE
      WHEN v_reviewed_badge IN ('emerging','rising','established','leading','visionary','pioneer','trailblazer','growing','owning','deal_maker','agency','proven','deal_making','scaling')
        THEN v_reviewed_badge::badge_level
      ELSE public.map_belt_to_badge_level(v_belt::text)
    END;
    RETURN QUERY SELECT v_belt, v_badge, 'reviewed'::text;
    RETURN;
  END IF;

  IF v_extracted_belt IN ('white','yellow','orange','green','blue','purple','black')
     OR v_extracted_badge IN ('emerging','rising','established','leading','visionary','pioneer','trailblazer','growing','owning','deal_maker','agency','proven','deal_making','scaling') THEN
    v_belt := CASE
      WHEN v_extracted_belt IN ('white','yellow','orange','green','blue','purple','black')
        THEN v_extracted_belt::belt_color
      ELSE public.map_badge_level_to_belt(v_extracted_badge)
    END;
    v_badge := CASE
      WHEN v_extracted_badge IN ('emerging','rising','established','leading','visionary','pioneer','trailblazer','growing','owning','deal_maker','agency','proven','deal_making','scaling')
        THEN v_extracted_badge::badge_level
      ELSE public.map_belt_to_badge_level(v_belt::text)
    END;
    RETURN QUERY SELECT v_belt, v_badge, 'extracted'::text;
    RETURN;
  END IF;

  RETURN QUERY SELECT 'white'::belt_color, 'emerging'::badge_level, 'default'::text;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_network_profile_canonical_state()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_effective RECORD;
  v_photo_from_a text;
  v_photo_from_generated text;
  v_assessment RECORD;
BEGIN
  IF NEW.extracted_belt_color IS NULL AND NEW.belt_color IS NOT NULL THEN
    NEW.extracted_belt_color := NEW.belt_color::text;
  END IF;

  IF NEW.extracted_badge_level IS NULL AND NEW.badge_level IS NOT NULL THEN
    NEW.extracted_badge_level := NEW.badge_level::text;
  END IF;

  SELECT * INTO v_effective
  FROM public.compute_effective_badge(
    NEW.reviewed_belt_color,
    NEW.reviewed_badge_level,
    NEW.extracted_belt_color,
    NEW.extracted_badge_level
  );

  NEW.effective_belt_color := v_effective.effective_belt_color;
  NEW.effective_badge_level := v_effective.effective_badge_level;
  NEW.badge_source := v_effective.badge_source;

  -- Keep legacy read paths aligned to effective values to stop drift
  NEW.belt_color := NEW.effective_belt_color;
  NEW.badge_level := NEW.effective_badge_level;

  v_photo_from_a := CASE WHEN NEW.site_version_a_with_photo IS NOT NULL THEN NEW.site_version_a_with_photo->'hero'->>'image_url' ELSE NULL END;
  v_photo_from_generated := CASE WHEN NEW.generated_site_content IS NOT NULL THEN NEW.generated_site_content->'hero'->>'image_url' ELSE NULL END;

  IF NEW.site_version_a_with_photo IS NULL AND NEW.generated_site_content IS NOT NULL AND v_photo_from_generated IS NOT NULL THEN
    NEW.site_version_a_with_photo := NEW.generated_site_content;
    v_photo_from_a := v_photo_from_generated;
  END IF;

  IF NEW.site_version_b_no_photo IS NULL AND NEW.generated_site_content IS NOT NULL THEN
    NEW.site_version_b_no_photo := jsonb_set(NEW.generated_site_content, '{hero,image_url}', 'null'::jsonb, true);
  END IF;

  IF NEW.photo_url IS NULL THEN
    NEW.photo_url := COALESCE(v_photo_from_a, v_photo_from_generated, NULL);
  END IF;

  NEW.has_photo := COALESCE(NEW.photo_url IS NOT NULL, false);

  IF NEW.preferred_site_version IS NULL OR NEW.preferred_site_version NOT IN ('A','B') THEN
    NEW.preferred_site_version := CASE WHEN NEW.has_photo THEN 'A' ELSE 'B' END;
  END IF;

  IF NEW.page_generation_status IS NULL THEN
    NEW.page_generation_status := CASE
      WHEN NEW.generated_site_content IS NOT NULL OR NEW.site_version_a_with_photo IS NOT NULL OR NEW.site_version_b_no_photo IS NOT NULL THEN 'generated'
      ELSE 'pending'
    END;
  END IF;

  IF NEW.profile_ready IS NULL THEN
    NEW.profile_ready := (NEW.user_id IS NOT NULL AND COALESCE(NEW.is_active, true));
  END IF;

  IF NEW.page_ready IS NULL THEN
    NEW.page_ready := CASE
      WHEN NEW.preferred_site_version = 'A' THEN NEW.site_version_a_with_photo IS NOT NULL
      WHEN NEW.preferred_site_version = 'B' THEN NEW.site_version_b_no_photo IS NOT NULL
      ELSE NEW.generated_site_content IS NOT NULL
    END;
  END IF;

  SELECT EXISTS(SELECT 1 FROM public.wallet_balances wb WHERE wb.user_id = NEW.user_id) INTO NEW.wallet_ready;

  SELECT ad.id, ad.source, COALESCE(ad.updated_at, ad.created_at, now()) AS assessed_at
  INTO v_assessment
  FROM public.assessment_data ad
  WHERE ad.user_id = NEW.user_id
  ORDER BY ad.created_at DESC
  LIMIT 1;

  IF FOUND THEN
    NEW.canonical_assessment_id := v_assessment.id;
    NEW.canonical_assessment_source := v_assessment.source;
    NEW.canonical_assessment_updated_at := v_assessment.assessed_at;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_assessment_to_network_profile()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  UPDATE public.network_profiles np
  SET reviewed_belt_color = COALESCE(NEW.reviewed_belt_color, np.reviewed_belt_color),
      reviewed_badge_level = COALESCE(NEW.reviewed_badge_level, np.reviewed_badge_level),
      canonical_assessment_id = NEW.id,
      canonical_assessment_source = NEW.source,
      canonical_assessment_updated_at = COALESCE(NEW.updated_at, NEW.created_at, now()),
      updated_at = now()
  WHERE np.user_id = NEW.user_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_network_profile_canonical_state ON public.network_profiles;
CREATE TRIGGER trg_sync_network_profile_canonical_state
BEFORE INSERT OR UPDATE ON public.network_profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_network_profile_canonical_state();

DROP TRIGGER IF EXISTS trg_sync_assessment_to_network_profile ON public.assessment_data;
CREATE TRIGGER trg_sync_assessment_to_network_profile
AFTER INSERT OR UPDATE OF reviewed_belt_color, reviewed_badge_level, source ON public.assessment_data
FOR EACH ROW
EXECUTE FUNCTION public.sync_assessment_to_network_profile();

CREATE OR REPLACE VIEW public.canonical_profile_state
WITH (security_invoker=on)
AS
SELECT
  np.id AS profile_state_id,
  np.user_id,
  p.full_name,
  p.email,
  np.display_name,
  np.user_type,
  np.business_name,
  np.industry,
  np.location,
  np.country,
  np.looking_for,
  np.can_offer,
  np.extracted_belt_color,
  np.extracted_badge_level,
  np.reviewed_belt_color,
  np.reviewed_badge_level,
  np.effective_belt_color,
  np.effective_badge_level,
  np.badge_source,
  np.site_version_a_with_photo,
  np.site_version_b_no_photo,
  np.preferred_site_version,
  np.has_photo,
  np.photo_url,
  np.page_generation_status,
  np.wallet_ready,
  np.profile_ready,
  np.page_ready,
  np.membership_tier,
  np.certification_status,
  np.canonical_assessment_id,
  np.canonical_assessment_source,
  np.canonical_assessment_updated_at,
  ad.headline,
  ad.vision,
  ad.business_description,
  ad.strengths,
  ad.growth_areas,
  ad.the_one,
  ad.goals_12_months,
  ad.action_items,
  ad.overall_score,
  ad.vision_score,
  ad.current_state_score,
  ad.funding_readiness_score,
  ad.business_development_score,
  ad.deal_maker_score,
  ad.source AS assessment_source
FROM public.network_profiles np
LEFT JOIN public.profiles p ON p.id = np.user_id
LEFT JOIN LATERAL (
  SELECT a.*
  FROM public.assessment_data a
  WHERE a.user_id = np.user_id
  ORDER BY a.created_at DESC
  LIMIT 1
) ad ON true;