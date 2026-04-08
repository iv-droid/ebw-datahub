-- Allow authenticated users to insert their own assessment data
CREATE POLICY "Users can insert own assessment data"
ON public.assessment_data
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Allow authenticated users to update their own assessment data  
CREATE POLICY "Users can update own assessment data"
ON public.assessment_data
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());