-- Update the experts table RLS policy to prevent direct public access to sensitive fields
-- Public browsing should use get_public_experts() function instead

-- First, drop the overly permissive "Anyone can view available experts" policy
DROP POLICY IF EXISTS "Anyone can view available experts" ON public.experts;

-- Create a more restrictive policy: authenticated users can view available experts
-- This still allows the marketplace to work but requires login for direct table access
CREATE POLICY "Authenticated users can view available experts"
ON public.experts
FOR SELECT
TO authenticated
USING (is_available = true);

-- Add a policy for anon users to use ONLY via the get_public_experts function
-- The function is SECURITY DEFINER so it bypasses RLS
-- Direct anon access to the table is now blocked