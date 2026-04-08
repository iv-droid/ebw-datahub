
-- 1. Add is_expired column
ALTER TABLE public.wallet_transactions 
ADD COLUMN IF NOT EXISTS is_expired BOOLEAN DEFAULT false;

-- 2. Backfill expires_at for existing credit transactions
UPDATE public.wallet_transactions
SET expires_at = created_at + interval '30 days'
WHERE type = 'credit' AND expires_at IS NULL;

-- 3. expire_stale_credits()
CREATE OR REPLACE FUNCTION public.expire_stale_credits()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_record RECORD;
  v_total_expired_credits INT := 0;
  v_users_affected INT := 0;
  v_errors INT := 0;
BEGIN
  FOR v_record IN
    SELECT user_id, SUM(credits) as total_expiring
    FROM wallet_transactions
    WHERE type = 'credit'
      AND is_expired = false
      AND expires_at IS NOT NULL
      AND expires_at < now()
      AND credits > 0
    GROUP BY user_id
  LOOP
    BEGIN
      UPDATE wallet_transactions
      SET is_expired = true
      WHERE user_id = v_record.user_id
        AND type = 'credit'
        AND is_expired = false
        AND expires_at IS NOT NULL
        AND expires_at < now();

      UPDATE wallet_balances
      SET credits = GREATEST(credits - v_record.total_expiring, 0),
          updated_at = now()
      WHERE user_id = v_record.user_id;

      INSERT INTO wallet_transactions (
        user_id, type, amount, credits, description,
        reference_type, claimed, claimed_at
      ) VALUES (
        v_record.user_id, 'debit', 0, v_record.total_expiring,
        v_record.total_expiring || ' BANXX expired (30-day policy)',
        'credit_expiration', true, now()
      );

      v_total_expired_credits := v_total_expired_credits + v_record.total_expiring;
      v_users_affected := v_users_affected + 1;
    EXCEPTION WHEN OTHERS THEN
      v_errors := v_errors + 1;
    END;
  END LOOP;

  RETURN jsonb_build_object(
    'expired_credits', v_total_expired_credits,
    'users_affected', v_users_affected,
    'errors', v_errors,
    'run_at', now()
  );
END;
$$;

-- 4. populate_daily_metrics()
CREATE OR REPLACE FUNCTION public.populate_daily_metrics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_date DATE := CURRENT_DATE;
  v_total_users INT;
  v_new_users INT;
  v_credits_awarded INT;
  v_credits_spent INT;
  v_credit_liability INT;
  v_total_credits_circulating INT;
  v_mrr_cents INT;
  v_active_subscribers INT;
  v_new_subscriptions INT;
  v_arpu_cents INT;
  v_gross_margin_pct NUMERIC;
  v_revenue_cents INT;
  v_assessments_completed INT;
  v_new_referrals INT;
  v_total_referrals INT;
  v_referral_clicks INT;
  v_churn_count INT;
  v_total_platform_cost_cents INT;
BEGIN
  SELECT count(*) INTO v_total_users FROM profiles;
  SELECT count(*) INTO v_new_users FROM profiles WHERE created_at::date = v_date;

  SELECT COALESCE(SUM(credits), 0) INTO v_credits_awarded
  FROM wallet_transactions WHERE type = 'credit' AND is_expired = false AND created_at::date = v_date;

  SELECT COALESCE(SUM(credits), 0) INTO v_credits_spent
  FROM wallet_transactions WHERE type = 'debit' AND reference_type != 'credit_expiration' AND created_at::date = v_date;

  SELECT COALESCE(SUM(credits), 0) INTO v_credit_liability FROM wallet_balances;
  v_total_credits_circulating := v_credit_liability;

  SELECT count(*) INTO v_active_subscribers
  FROM network_profiles WHERE membership_tier IN ('starter', 'gold', 'rose', 'black');

  SELECT COALESCE(SUM(
    CASE membership_tier
      WHEN 'starter' THEN 2000 WHEN 'gold' THEN 5900
      WHEN 'rose' THEN 19700 WHEN 'black' THEN 49700 ELSE 0
    END
  ), 0) INTO v_mrr_cents
  FROM network_profiles WHERE membership_tier IN ('starter', 'gold', 'rose', 'black');

  v_new_subscriptions := 0;
  v_churn_count := 0;

  SELECT COALESCE(SUM(gross_amount_cents), 0) INTO v_revenue_cents
  FROM platform_transactions WHERE created_at::date = v_date;

  SELECT COALESCE(SUM(
    CASE WHEN net_revenue_cents < gross_amount_cents 
      THEN gross_amount_cents - net_revenue_cents ELSE 0 END
  ), 0) INTO v_total_platform_cost_cents
  FROM platform_transactions WHERE created_at::date = v_date;

  IF v_revenue_cents > 0 THEN
    v_gross_margin_pct := ((v_revenue_cents - v_total_platform_cost_cents)::NUMERIC / v_revenue_cents) * 100;
  ELSE
    v_gross_margin_pct := 0;
  END IF;

  IF v_active_subscribers > 0 THEN
    v_arpu_cents := v_mrr_cents / v_active_subscribers;
  ELSE
    v_arpu_cents := 0;
  END IF;

  SELECT count(*) INTO v_assessments_completed FROM assessment_data WHERE completed_at::date = v_date;
  SELECT count(*) INTO v_new_referrals FROM referrals WHERE referral_started_at::date = v_date;
  SELECT count(*) INTO v_total_referrals FROM referrals;
  v_referral_clicks := 0;

  INSERT INTO daily_metrics (
    date, total_users, new_users, credits_awarded, credits_spent,
    total_credits_circulating, total_credit_liability,
    mrr_cents, active_subscribers, new_subscriptions, churn_count,
    revenue_cents, gross_margin_pct, arpu_cents,
    assessments_completed, new_referrals, total_referrals, referral_clicks
  ) VALUES (
    v_date, v_total_users, v_new_users, v_credits_awarded, v_credits_spent,
    v_total_credits_circulating, v_credit_liability,
    v_mrr_cents, v_active_subscribers, v_new_subscriptions, v_churn_count,
    v_revenue_cents, v_gross_margin_pct, v_arpu_cents,
    v_assessments_completed, v_new_referrals, v_total_referrals, v_referral_clicks
  )
  ON CONFLICT (date) DO UPDATE SET
    total_users = EXCLUDED.total_users, new_users = EXCLUDED.new_users,
    credits_awarded = EXCLUDED.credits_awarded, credits_spent = EXCLUDED.credits_spent,
    total_credits_circulating = EXCLUDED.total_credits_circulating,
    total_credit_liability = EXCLUDED.total_credit_liability,
    mrr_cents = EXCLUDED.mrr_cents, active_subscribers = EXCLUDED.active_subscribers,
    new_subscriptions = EXCLUDED.new_subscriptions, churn_count = EXCLUDED.churn_count,
    revenue_cents = EXCLUDED.revenue_cents, gross_margin_pct = EXCLUDED.gross_margin_pct,
    arpu_cents = EXCLUDED.arpu_cents, assessments_completed = EXCLUDED.assessments_completed,
    new_referrals = EXCLUDED.new_referrals, total_referrals = EXCLUDED.total_referrals,
    referral_clicks = EXCLUDED.referral_clicks, updated_at = now();

  RETURN jsonb_build_object(
    'date', v_date, 'total_users', v_total_users, 'mrr_cents', v_mrr_cents,
    'credit_liability', v_credit_liability, 'gross_margin_pct', v_gross_margin_pct,
    'arpu_cents', v_arpu_cents
  );
END;
$$;
