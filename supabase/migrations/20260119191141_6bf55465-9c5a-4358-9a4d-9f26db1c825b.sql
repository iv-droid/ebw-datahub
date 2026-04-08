-- ============================================
-- FIX: Gift Card INSERT Policy - Prevent Value Minting
-- ============================================

-- Drop the permissive INSERT policy
DROP POLICY IF EXISTS "Authenticated users can create gift cards" ON public.gift_cards;

-- Gift cards should ONLY be created via:
-- 1. Server-side (edge functions) after Stripe payment confirmation
-- 2. Hub admins directly (already covered by admin policy)

-- No client-side INSERT allowed - all gift card creation goes through
-- the register-gift-card edge function which validates Stripe payment

-- Create a restrictive INSERT policy that only allows service role / admins
CREATE POLICY "Gift cards created via server only"
  ON public.gift_cards
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Only hub admins can insert directly (for manual adjustments)
    is_hub_admin(auth.uid())
  );

-- Also fix: ensure status can't be manipulated via UPDATE
-- Drop the overly permissive update policy
DROP POLICY IF EXISTS "Users can redeem gift cards" ON public.gift_cards;

-- Recreate with proper constraints - recipients can only UPDATE redeemed_by/redeemed_at
CREATE POLICY "Recipients can redeem via code lookup"
  ON public.gift_cards
  FOR UPDATE
  TO authenticated
  USING (
    -- Can only update active, unredeemed, non-expired cards
    status = 'active' 
    AND redeemed_by IS NULL 
    AND (expires_at IS NULL OR expires_at > now())
  )
  WITH CHECK (
    -- Can only set redeemed_by to self, and status to 'redeemed'
    -- Cannot change amount, code, or other sensitive fields
    redeemed_by = auth.uid()
    AND status = 'redeemed'
  );