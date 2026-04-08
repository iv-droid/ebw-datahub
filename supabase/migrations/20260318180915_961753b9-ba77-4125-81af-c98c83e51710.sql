-- Allow hub_admins to view all daily_recommendations (for view-as-member mode)
CREATE POLICY "Hub admins can view all recommendations"
ON public.daily_recommendations
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'hub_admin'::app_role));