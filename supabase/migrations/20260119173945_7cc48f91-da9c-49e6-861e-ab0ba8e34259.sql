-- =====================================================
-- CRITICAL SECURITY FIX: Lock down gift_cards table
-- =====================================================

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Gift cards are publicly viewable" ON public.gift_cards;
DROP POLICY IF EXISTS "Anyone can view gift cards" ON public.gift_cards;
DROP POLICY IF EXISTS "Public can view gift cards" ON public.gift_cards;

-- Create secure policies: Only purchaser, recipient, or admin can view
CREATE POLICY "Users can view their own gift cards" 
ON public.gift_cards 
FOR SELECT 
TO authenticated
USING (
  auth.uid() = redeemed_by 
  OR auth.email() = recipient_email 
  OR auth.email() = purchased_by_email
  OR public.is_hub_admin(auth.uid())
);

-- Secure INSERT: Only authenticated users
CREATE POLICY "Authenticated users can create gift cards"
ON public.gift_cards
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Secure UPDATE: Only for redemption by recipient or admin
CREATE POLICY "Recipients can redeem their gift cards"
ON public.gift_cards
FOR UPDATE
TO authenticated
USING (
  auth.email() = recipient_email 
  OR public.is_hub_admin(auth.uid())
)
WITH CHECK (
  auth.email() = recipient_email 
  OR public.is_hub_admin(auth.uid())
);

-- =====================================================
-- CRITICAL SECURITY FIX: Lock down tester_access_codes
-- =====================================================

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Anyone can view tester access codes" ON public.tester_access_codes;
DROP POLICY IF EXISTS "Public can view tester access codes" ON public.tester_access_codes;
DROP POLICY IF EXISTS "Tester access codes are viewable" ON public.tester_access_codes;

-- Create secure policy: Only hub_admin can view all codes
CREATE POLICY "Hub admins can view all tester access codes"
ON public.tester_access_codes
FOR SELECT
TO authenticated
USING (public.is_hub_admin(auth.uid()));

-- Testers can view only their own code (using tester_id which links to testers table)
CREATE POLICY "Testers can view their own access code"
ON public.tester_access_codes
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.testers t 
    WHERE t.id = tester_id 
    AND t.user_id = auth.uid()
  )
);

-- Only hub_admin can create/update codes
CREATE POLICY "Hub admins can manage tester access codes"
ON public.tester_access_codes
FOR ALL
TO authenticated
USING (public.is_hub_admin(auth.uid()))
WITH CHECK (public.is_hub_admin(auth.uid()));