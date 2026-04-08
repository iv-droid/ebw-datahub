-- Fix function search_path warnings

CREATE OR REPLACE FUNCTION public.mask_email(_email text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN _email IS NULL OR position('@' in _email) = 0 THEN NULL
    ELSE
      left(split_part(_email, '@', 1), 2)
      || '***@'
      || split_part(_email, '@', 2)
  END;
$$;

CREATE OR REPLACE FUNCTION public.referrals_mask_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.referred_email IS NOT NULL THEN
    NEW.referred_email := public.mask_email(NEW.referred_email);
  END IF;
  RETURN NEW;
END;
$$;