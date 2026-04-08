
CREATE OR REPLACE FUNCTION public.claim_unclaimed_assessments()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email TEXT;
  v_assessment_response RECORD;
  v_wallet RECORD;
  v_credits_to_award INT := 25;
  v_already_awarded BOOLEAN;
  v_referrer_code TEXT;
  v_invited_by_name TEXT;
  v_referrer_id UUID;
  v_referral_exists BOOLEAN;
  v_referrer_wallet RECORD;
  v_referral_credits INT := 10;
  v_display_name TEXT;
  v_np_exists BOOLEAN;
  v_resp_data JSONB;
BEGIN
  -- Get user email from the new profile
  v_email := NEW.email;
  
  IF v_email IS NULL THEN
    RETURN NEW;
  END IF;

  -- Find unclaimed assessment responses where user_id is null and email matches
  FOR v_assessment_response IN
    SELECT ar.id, ar.responses
    FROM assessment_responses ar
    JOIN assessments a ON a.id = ar.assessment_id AND a.title = 'Lite Assessment'
    WHERE ar.user_id IS NULL
      AND ar.responses->>'email' = v_email
  LOOP
    -- Link the assessment response to this user
    UPDATE assessment_responses
    SET user_id = NEW.id
    WHERE id = v_assessment_response.id;

    -- Extract response data for network_profile creation
    v_resp_data := v_assessment_response.responses;

    -- Check if network_profiles row already exists
    SELECT EXISTS(
      SELECT 1 FROM network_profiles WHERE user_id = NEW.id
    ) INTO v_np_exists;

    IF NOT v_np_exists THEN
      -- Generate display_name slug from the name in the assessment
      v_display_name := LOWER(REPLACE(TRIM(COALESCE(v_resp_data->>'name', NEW.full_name, split_part(NEW.email, '@', 1))), ' ', '-'));
      -- Remove non-alphanumeric except hyphens
      v_display_name := regexp_replace(v_display_name, '[^a-z0-9-]', '', 'g');
      -- Remove double hyphens
      v_display_name := regexp_replace(v_display_name, '-+', '-', 'g');
      v_display_name := TRIM(BOTH '-' FROM v_display_name);

      INSERT INTO network_profiles (
        user_id,
        display_name,
        user_type,
        belt_color,
        badge_level,
        business_name,
        industry,
        location,
        is_active,
        onboarding_status,
        onboarding_step,
        updated_at
      ) VALUES (
        NEW.id,
        v_display_name,
        COALESCE(
          CASE v_resp_data->>'entrepreneur_type'
            WHEN 'first_time' THEN 'entrepreneur_first_time'
            WHEN 'serial' THEN 'entrepreneur_serial'
            WHEN 'proven' THEN 'entrepreneur_proven'
            WHEN 'executive' THEN 'entrepreneur_executive'
            ELSE 'entrepreneur_first_time'
          END,
          'entrepreneur_first_time'
        ),
        COALESCE(v_resp_data->>'badge_color', 'white'),
        'emerging',
        v_resp_data->>'company',
        CASE WHEN v_resp_data->>'industry' IS NOT NULL THEN ARRAY[v_resp_data->>'industry'] ELSE NULL END,
        v_resp_data->>'location',
        true,
        'in_progress',
        'assessment_complete',
        now()
      );
    END IF;

    -- Check if credits already awarded for lite_assessment
    SELECT EXISTS(
      SELECT 1 FROM wallet_transactions
      WHERE user_id = NEW.id AND reference_type = 'lite_assessment'
    ) INTO v_already_awarded;

    IF NOT v_already_awarded THEN
      -- Get or create wallet
      SELECT credits, lifetime_credits INTO v_wallet
      FROM wallet_balances
      WHERE user_id = NEW.id;

      IF FOUND THEN
        UPDATE wallet_balances
        SET credits = credits + v_credits_to_award,
            lifetime_credits = lifetime_credits + v_credits_to_award
        WHERE user_id = NEW.id;
      ELSE
        INSERT INTO wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
        VALUES (NEW.id, 50 + v_credits_to_award, 50 + v_credits_to_award, 0, 0);
      END IF;

      -- Record the transaction
      INSERT INTO wallet_transactions (user_id, type, amount, credits, description, reference_type, claimed, claimed_at)
      VALUES (NEW.id, 'credit', 0, v_credits_to_award, 'Lite Assessment Completed (auto-linked)', 'lite_assessment', true, now());
    END IF;

    -- Process referral from saved invite code
    v_referrer_code := v_resp_data->>'invite_code';
    v_invited_by_name := v_resp_data->>'invited_by';
    
    -- Also check referrer_code field (used by edge function submissions)
    IF v_referrer_code IS NULL OR v_referrer_code = '' THEN
      v_referrer_code := v_resp_data->>'referrer_code';
    END IF;
    
    IF v_referrer_code IS NOT NULL AND v_referrer_code != '' THEN
      -- Check if referral already exists for this user
      SELECT EXISTS(
        SELECT 1 FROM referrals WHERE referred_user_id = NEW.id
      ) INTO v_referral_exists;

      IF NOT v_referral_exists THEN
        -- Find referrer by code (first 8 chars of user_id, uppercased)
        SELECT id INTO v_referrer_id
        FROM profiles
        WHERE UPPER(LEFT(id::text, 8)) = UPPER(v_referrer_code)
        LIMIT 1;

        IF v_referrer_id IS NOT NULL THEN
          -- Link user to referrer
          UPDATE profiles
          SET referred_by = v_referrer_id
          WHERE id = NEW.id;

          -- Create referral record
          INSERT INTO referrals (
            referrer_id, referred_user_id, referred_email,
            status, commission_rate, commission_tier, referral_started_at
          ) VALUES (
            v_referrer_id, NEW.id, NEW.email,
            'signed_up', 20.00, 'initial', now()
          );

          -- Award 10 BANXX credits to referrer
          SELECT credits, lifetime_credits INTO v_referrer_wallet
          FROM wallet_balances
          WHERE user_id = v_referrer_id;

          IF FOUND THEN
            UPDATE wallet_balances
            SET credits = credits + v_referral_credits,
                lifetime_credits = lifetime_credits + v_referral_credits
            WHERE user_id = v_referrer_id;
          END IF;

          -- Record referrer's credit transaction
          INSERT INTO wallet_transactions (
            user_id, type, amount, credits, description,
            reference_type, reference_id, claimed, claimed_at
          ) VALUES (
            v_referrer_id, 'credit', 0, v_referral_credits,
            'Referral bonus: ' || COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email) || ' joined via your invite code',
            'referral_signup', NEW.id, true, now()
          );
        END IF;
      END IF;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$function$;
