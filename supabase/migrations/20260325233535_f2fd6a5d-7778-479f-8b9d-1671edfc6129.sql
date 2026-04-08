CREATE POLICY "Hub admins can view all feedback"
ON public.community_feedback
FOR SELECT
TO authenticated
USING (public.is_hub_admin(auth.uid()));