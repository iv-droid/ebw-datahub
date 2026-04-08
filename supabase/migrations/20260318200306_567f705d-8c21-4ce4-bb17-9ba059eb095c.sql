
-- Add capability vs certification fields to network_profiles
ALTER TABLE public.network_profiles 
  ADD COLUMN IF NOT EXISTS is_certified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS access_tier text NOT NULL DEFAULT 'lite',
  ADD COLUMN IF NOT EXISTS display_belt_color text,
  ADD COLUMN IF NOT EXISTS display_badge_level text;

-- Update is_certified for existing certified members
UPDATE public.network_profiles
SET is_certified = true
WHERE membership_tier = 'certified' OR certification_status = 'certified';

-- Update is_verified for verified members
UPDATE public.network_profiles
SET is_verified = true
WHERE certification_status = 'verified';

-- Set access_tier based on membership
UPDATE public.network_profiles
SET access_tier = CASE
  WHEN certification_status = 'verified' THEN 'verified'
  WHEN certification_status = 'certified' OR membership_tier = 'certified' THEN 'paid'
  ELSE 'lite'
END;

-- Replace the canonical trigger to include display logic
CREATE OR REPLACE FUNCTION public.sync_network_profile_canonical_state()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  v_effective RECORD;
  v_photo_from_a text;
  v_photo_from_generated text;
  v_assessment RECORD;
  v_eff_belt_idx int;
  v_cap_idx int;
  v_belt_order text[] := ARRAY['white','yellow','orange','green','blue','purple','black'];
BEGIN
  -- Seed extracted from legacy columns if missing
  IF NEW.extracted_belt_color IS NULL AND NEW.belt_color IS NOT NULL THEN
    NEW.extracted_belt_color := NEW.belt_color::text;
  END IF;
  IF NEW.extracted_badge_level IS NULL AND NEW.badge_level IS NOT NULL THEN
    NEW.extracted_badge_level := NEW.badge_level::text;
  END IF;

  -- Compute effective badge (reviewed > extracted > default)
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

  -- Keep legacy columns aligned
  NEW.belt_color := NEW.effective_belt_color;
  NEW.badge_level := NEW.effective_badge_level;

  -- ── Certification logic ──
  -- Derive is_certified / is_verified from certification_status if set
  IF NEW.certification_status = 'verified' THEN
    NEW.is_verified := true;
    NEW.is_certified := true;
    NEW.access_tier := 'verified';
  ELSIF NEW.certification_status = 'certified' OR NEW.membership_tier = 'certified' THEN
    NEW.is_certified := true;
    NEW.access_tier := 'paid';
  ELSE
    -- Keep whatever was explicitly set, default lite
    IF NEW.is_verified THEN
      NEW.is_certified := true;
      NEW.access_tier := 'verified';
    ELSIF NEW.is_certified THEN
      NEW.access_tier := 'paid';
    ELSE
      NEW.access_tier := 'lite';
    END IF;
  END IF;

  -- ── Display logic (capability capped by certification) ──
  -- Certified/Verified: display = effective (full capability)
  -- Lite/Official: display capped at orange (index 2)
  IF NEW.is_certified THEN
    NEW.display_belt_color := NEW.effective_belt_color::text;
    NEW.display_badge_level := NEW.effective_badge_level::text;
  ELSE
    -- Cap at orange / established
    v_eff_belt_idx := array_position(v_belt_order, NEW.effective_belt_color::text);
    v_cap_idx := 3; -- orange is index 3 in 1-based array
    IF v_eff_belt_idx IS NULL OR v_eff_belt_idx <= v_cap_idx THEN
      NEW.display_belt_color := NEW.effective_belt_color::text;
      NEW.display_badge_level := NEW.effective_badge_level::text;
    ELSE
      NEW.display_belt_color := 'orange';
      NEW.display_badge_level := 'established';
    END IF;
  END IF;

  -- ── Site version logic ──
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

  -- ── Readiness flags ──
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

  -- ── Canonical assessment link ──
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
$function$;

-- Force recompute display fields for all existing profiles
UPDATE public.network_profiles SET updated_at = now() WHERE user_id IS NOT NULL;
