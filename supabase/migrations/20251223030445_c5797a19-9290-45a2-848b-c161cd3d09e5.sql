-- Add referred_by column to profiles table to track who referred each user
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES public.profiles(id);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_referred_by ON public.profiles(referred_by);

-- Add referral_created_at column to referrals table to track when referral relationship started (for 12-month commission tracking)
ALTER TABLE public.referrals
ADD COLUMN IF NOT EXISTS referral_started_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Add commission_tier column to track whether it's the 20% or 2% tier
ALTER TABLE public.referrals
ADD COLUMN IF NOT EXISTS commission_tier TEXT DEFAULT 'initial' CHECK (commission_tier IN ('initial', 'lifetime'));

-- Function to process referral on user signup
CREATE OR REPLACE FUNCTION public.handle_referral_on_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  referrer_id_found UUID;
  referral_code TEXT;
BEGIN
  -- Check if user has a referral code in their metadata
  referral_code := NEW.raw_user_meta_data ->> 'referral_code';
  
  IF referral_code IS NOT NULL AND referral_code != '' THEN
    -- Find the referrer by their code (first 8 chars of user_id uppercase)
    SELECT id INTO referrer_id_found
    FROM public.profiles
    WHERE UPPER(LEFT(id::text, 8)) = UPPER(referral_code)
    LIMIT 1;
    
    IF referrer_id_found IS NOT NULL THEN
      -- Update the new user's profile with referred_by
      UPDATE public.profiles
      SET referred_by = referrer_id_found
      WHERE id = NEW.id;
      
      -- Create referral record
      INSERT INTO public.referrals (
        referrer_id,
        referred_user_id,
        referred_email,
        status,
        commission_rate,
        commission_tier,
        referral_started_at
      ) VALUES (
        referrer_id_found,
        NEW.id,
        NEW.email,
        'signed_up',
        20.00,
        'initial',
        now()
      );
      
      -- Award 10 credits to the referrer
      UPDATE public.wallet_balances
      SET 
        credits = credits + 10,
        lifetime_credits = lifetime_credits + 10
      WHERE user_id = referrer_id_found;
      
      -- Record the credit transaction
      INSERT INTO public.wallet_transactions (
        user_id,
        type,
        amount,
        credits,
        description,
        reference_type,
        reference_id
      ) VALUES (
        referrer_id_found,
        'credit',
        0,
        10,
        'Referral signup bonus - ' || COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email),
        'referral_signup',
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for referral processing (runs after handle_new_user so profile exists)
DROP TRIGGER IF EXISTS on_auth_user_referral ON auth.users;
CREATE TRIGGER on_auth_user_referral
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_referral_on_signup();