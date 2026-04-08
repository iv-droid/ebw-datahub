-- Tighten data access to address security warnings

-- Ensure RLS is enabled on sensitive tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

-- Drop existing policies (avoid guessing names)
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='profiles' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', pol.policyname);
  END LOOP;
END $$;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='organizations' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.organizations', pol.policyname);
  END LOOP;
END $$;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='wallet_balances' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.wallet_balances', pol.policyname);
  END LOOP;
END $$;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='referrals' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.referrals', pol.policyname);
  END LOOP;
END $$;

-- PROFILES: only self (and hub admins) can read/update
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "Hub admins can view all profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'hub_admin'::public.app_role));

-- ORGANIZATIONS: only hub admins can view all; org members can view their org row
CREATE POLICY "Hub admins can view all organizations" ON public.organizations
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'hub_admin'::public.app_role));

CREATE POLICY "Org members can view their org" ON public.organizations
  FOR SELECT TO authenticated
  USING (id = (get_user_org(auth.uid()))::uuid);

-- Prevent authenticated/anon from selecting the api_key column at all
REVOKE SELECT (api_key) ON TABLE public.organizations FROM anon;
REVOKE SELECT (api_key) ON TABLE public.organizations FROM authenticated;

-- WALLET BALANCES: read-only for users; all mutations must happen server-side
CREATE POLICY "Users can view own wallet" ON public.wallet_balances
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Hub admins can view all wallets" ON public.wallet_balances
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'hub_admin'::public.app_role));

REVOKE INSERT, UPDATE, DELETE ON TABLE public.wallet_balances FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.wallet_balances FROM authenticated;

-- REFERRALS: users can only read their own referrals; creation/update is server-side
CREATE POLICY "Users can view own referrals" ON public.referrals
  FOR SELECT TO authenticated
  USING (referrer_id = auth.uid());

CREATE POLICY "Hub admins can view all referrals" ON public.referrals
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'hub_admin'::public.app_role));

REVOKE INSERT, UPDATE, DELETE ON TABLE public.referrals FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.referrals FROM authenticated;

-- Mask referred_email at write-time so it is never stored in cleartext
CREATE OR REPLACE FUNCTION public.mask_email(_email text)
RETURNS text
LANGUAGE sql
IMMUTABLE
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
AS $$
BEGIN
  IF NEW.referred_email IS NOT NULL THEN
    NEW.referred_email := public.mask_email(NEW.referred_email);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_referrals_mask_email ON public.referrals;
CREATE TRIGGER trg_referrals_mask_email
BEFORE INSERT OR UPDATE ON public.referrals
FOR EACH ROW
EXECUTE FUNCTION public.referrals_mask_email();

-- Backfill existing rows
UPDATE public.referrals
SET referred_email = public.mask_email(referred_email)
WHERE referred_email IS NOT NULL;