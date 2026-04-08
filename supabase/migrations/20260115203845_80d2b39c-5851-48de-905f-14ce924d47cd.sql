-- Fix critical RLS vulnerability: Service role policy was incorrectly set to {public}
DROP POLICY IF EXISTS "Service role full access clients" ON public.expert_clients;

-- Recreate with proper service_role restriction
CREATE POLICY "Service role full access clients" 
ON public.expert_clients FOR ALL 
TO service_role 
USING (true);