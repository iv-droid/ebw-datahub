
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
  v_answers JSONB;
  v_industries TEXT[];
  v_interests TEXT[];
  v_looking_for TEXT[];
  v_can_offer TEXT[];
  v_expertise TEXT[];
BEGIN
  v_email := NEW.email;
  
  IF v_email IS NULL THEN
    RETURN NEW;
  END IF;

  FOR v_assessment_response IN
    SELECT ar.id, ar.responses
    FROM assessment_responses ar
    JOIN assessments a ON a.id = ar.assessment_id AND a.title = 'Lite Assessment'
    WHERE ar.user_id IS NULL
      AND ar.responses->>'email' = v_email
  LOOP
    UPDATE assessment_responses
    SET user_id = NEW.id
    WHERE id = v_assessment_response.id;

    v_resp_data := v_assessment_response.responses;
    v_answers := v_resp_data->'answers';

    -- Extract industries from answers
    IF v_answers IS NOT NULL AND v_answers->'industries' IS NOT NULL THEN
      SELECT ARRAY(SELECT jsonb_array_elements_text(v_answers->'industries')) INTO v_industries;
    ELSE
      v_industries := NULL;
    END IF;

    -- Map interests to looking_for
    v_looking_for := ARRAY[]::TEXT[];
    IF v_answers IS NOT NULL AND v_answers->'interests' IS NOT NULL THEN
      SELECT ARRAY(SELECT jsonb_array_elements_text(v_answers->'interests')) INTO v_interests;
      IF 'investment' = ANY(v_interests) THEN
        v_looking_for := array_append(v_looking_for, 'Investment opportunities');
      END IF;
      IF 'mentorship' = ANY(v_interests) THEN
        v_looking_for := array_append(v_looking_for, 'Mentorship & advisory');
      END IF;
      IF 'networking' = ANY(v_interests) THEN
        v_looking_for := array_append(v_looking_for, 'Strategic networking');
      END IF;
      IF 'partnerships' = ANY(v_interests) THEN
        v_looking_for := array_append(v_looking_for, 'Business partnerships');
      END IF;
      IF 'funding' = ANY(v_interests) THEN
        v_looking_for := array_append(v_looking_for, 'Funding & capital');
      END IF;
      IF 'dealflow' = ANY(v_interests) THEN
        v_looking_for := array_append(v_looking_for, 'Deal flow');
      END IF;
    END IF;

    -- Build can_offer based on user type and check size
    v_can_offer := ARRAY[]::TEXT[];
    IF v_resp_data->>'entrepreneur_type' = 'investor' THEN
      v_can_offer := array_append(v_can_offer, 'Capital investment');
      IF v_answers IS NOT NULL AND v_answers->>'checkSize' IS NOT NULL THEN
        v_can_offer := array_append(v_can_offer, 'Check size: ' || v_answers->>'checkSize');
      END IF;
      v_can_offer := array_append(v_can_offer, 'Deal structuring');
    END IF;
    IF v_industries IS NOT NULL THEN
      FOREACH v_display_name IN ARRAY v_industries LOOP
        v_can_offer := array_append(v_can_offer, initcap(v_display_name) || ' expertise');
      END LOOP;
    END IF;

    -- Build expertise from industries
    v_expertise := ARRAY[]::TEXT[];
    IF v_industries IS NOT NULL THEN
      FOREACH v_display_name IN ARRAY v_industries LOOP
        v_expertise := array_append(v_expertise, initcap(v_display_name));
      END LOOP;
    END IF;
    IF v_resp_data->>'entrepreneur_type' = 'investor' THEN
      v_expertise := array_append(v_expertise, 'Investment');
      v_expertise := array_append(v_expertise, 'Capital Partnerships');
    END IF;

    -- Nullify empty arrays
    IF array_length(v_looking_for, 1) IS NULL THEN v_looking_for := NULL; END IF;
    IF array_length(v_can_offer, 1) IS NULL THEN v_can_offer := NULL; END IF;
    IF array_length(v_expertise, 1) IS NULL THEN v_expertise := NULL; END IF;

    SELECT EXISTS(
      SELECT 1 FROM network_profiles WHERE user_id = NEW.id
    ) INTO v_np_exists;

    IF NOT v_np_exists THEN
      v_display_name := LOWER(REPLACE(TRIM(COALESCE(v_resp_data->>'name', NEW.full_name, split_part(NEW.email, '@', 1))), ' ', '-'));
      v_display_name := regexp_replace(v_display_name, '[^a-z0-9-]', '', 'g');
      v_display_name := regexp_replace(v_display_name, '-+', '-', 'g');
      v_display_name := TRIM(BOTH '-' FROM v_display_name);

      INSERT INTO network_profiles (
        user_id, display_name, user_type, belt_color, badge_level,
        business_name, industry, location, looking_for, can_offer, expertise,
        is_active, onboarding_status, onboarding_step, updated_at
      ) VALUES (
        NEW.id, v_display_name,
        COALESCE(
          CASE v_resp_data->>'entrepreneur_type'
            WHEN 'first_time' THEN 'entrepreneur_first_time'
            WHEN 'serial' THEN 'entrepreneur_serial'
            WHEN 'proven' THEN 'entrepreneur_proven'
            WHEN 'executive' THEN 'entrepreneur_executive'
            WHEN 'investor' THEN 'investor'
            ELSE 'entrepreneur_first_time'
          END,
          'entrepreneur_first_time'
        ),
        COALESCE(v_resp_data->>'badge_color', 'white'),
        'emerging',
        v_resp_data->>'company',
        CASE WHEN v_industries IS NOT NULL THEN v_industries
             WHEN v_resp_data->>'industry' IS NOT NULL THEN ARRAY[v_resp_data->>'industry']
             ELSE NULL END,
        v_resp_data->>'location',
        v_looking_for,
        v_can_offer,
        v_expertise,
        true, 'in_progress', 'assessment_complete', now()
      );
    ELSE
      -- Update existing profile with matching fields if they're empty
      UPDATE network_profiles
      SET
        looking_for = COALESCE(looking_for, v_looking_for),
        can_offer = COALESCE(can_offer, v_can_offer),
        expertise = COALESCE(expertise, v_expertise),
        industry = COALESCE(industry, 
          CASE WHEN v_industries IS NOT NULL THEN v_industries
               WHEN v_resp_data->>'industry' IS NOT NULL THEN ARRAY[v_resp_data->>'industry']
               ELSE NULL END),
        location = COALESCE(location, v_resp_data->>'location'),
        business_name = COALESCE(business_name, v_resp_data->>'company'),
        updated_at = now()
      WHERE user_id = NEW.id;
    END IF;

    -- Credits logic (unchanged)
    SELECT EXISTS(
      SELECT 1 FROM wallet_transactions
      WHERE user_id = NEW.id AND reference_type = 'lite_assessment'
    ) INTO v_already_awarded;

    IF NOT v_already_awarded THEN
      SELECT credits, lifetime_credits INTO v_wallet
      FROM wallet_balances WHERE user_id = NEW.id;

      IF FOUND THEN
        UPDATE wallet_balances
        SET credits = credits + v_credits_to_award,
            lifetime_credits = lifetime_credits + v_credits_to_award
        WHERE user_id = NEW.id;
      ELSE
        INSERT INTO wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
        VALUES (NEW.id, 50 + v_credits_to_award, 50 + v_credits_to_award, 0, 0);
      END IF;

      INSERT INTO wallet_transactions (user_id, type, amount, credits, description, reference_type, claimed, claimed_at)
      VALUES (NEW.id, 'credit', 0, v_credits_to_award, 'Lite Assessment Completed (auto-linked)', 'lite_assessment', true, now());
    END IF;

    -- Referral logic (unchanged)
    v_referrer_code := v_resp_data->>'invite_code';
    v_invited_by_name := v_resp_data->>'invited_by';
    IF v_referrer_code IS NULL OR v_referrer_code = '' THEN
      v_referrer_code := v_resp_data->>'referrer_code';
    END IF;
    
    IF v_referrer_code IS NOT NULL AND v_referrer_code != '' THEN
      SELECT EXISTS(
        SELECT 1 FROM referrals WHERE referred_user_id = NEW.id
      ) INTO v_referral_exists;

      IF NOT v_referral_exists THEN
        SELECT id INTO v_referrer_id
        FROM profiles
        WHERE UPPER(LEFT(id::text, 8)) = UPPER(v_referrer_code)
        LIMIT 1;

        IF v_referrer_id IS NOT NULL THEN
          UPDATE profiles SET referred_by = v_referrer_id WHERE id = NEW.id;

          INSERT INTO referrals (
            referrer_id, referred_user_id, referred_email,
            status, commission_rate, commission_tier, referral_started_at
          ) VALUES (
            v_referrer_id, NEW.id, NEW.email,
            'signed_up', 20.00, 'initial', now()
          );

          SELECT credits, lifetime_credits INTO v_referrer_wallet
          FROM wallet_balances WHERE user_id = v_referrer_id;

          IF FOUND THEN
            UPDATE wallet_balances
            SET credits = credits + v_referral_credits,
                lifetime_credits = lifetime_credits + v_referral_credits
            WHERE user_id = v_referrer_id;
          END IF;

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
