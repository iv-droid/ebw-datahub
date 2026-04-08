
-- Burn BANXX credits when a member receives an assessment response
CREATE OR REPLACE FUNCTION public.burn_credits_on_assessment_response()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_cost INT;
  v_owner_id UUID;
BEGIN
  -- Get the credit cost from the assessment
  SELECT credit_cost_per_response, owner_user_id
  INTO v_cost, v_owner_id
  FROM public.member_assessments
  WHERE id = NEW.assessment_id;

  IF v_cost IS NULL OR v_cost <= 0 THEN
    RETURN NEW;
  END IF;

  -- Deduct from owner's wallet
  UPDATE public.wallet_balances
  SET credits = GREATEST(credits - v_cost, 0)
  WHERE user_id = v_owner_id;

  -- Record the transaction
  INSERT INTO public.wallet_transactions (
    user_id, type, amount, credits, description,
    reference_type, reference_id, claimed, claimed_at
  ) VALUES (
    v_owner_id, 'debit', 0, v_cost,
    'Assessment response received',
    'assessment_response', NEW.id::text, true, now()
  );

  -- Increment total_responses counter
  UPDATE public.member_assessments
  SET total_responses = total_responses + 1
  WHERE id = NEW.assessment_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_burn_credits_assessment_response
  AFTER INSERT ON public.member_assessment_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.burn_credits_on_assessment_response();
