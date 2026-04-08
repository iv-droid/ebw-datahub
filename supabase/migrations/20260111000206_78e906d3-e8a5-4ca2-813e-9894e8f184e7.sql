-- ============================================
-- Claire - Accountability Partner Data Schema
-- ============================================
-- Adding progress_logs table for tracking commitment updates
-- This completes the data model specified in Claire's spec

-- Create progress_logs table for tracking commitment status updates
CREATE TABLE IF NOT EXISTS public.progress_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  commitment_id UUID REFERENCES public.user_tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  status_update TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.progress_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for progress_logs
CREATE POLICY "Users can view their own progress logs"
ON public.progress_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own progress logs"
ON public.progress_logs
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Add index for faster queries
CREATE INDEX idx_progress_logs_user_id ON public.progress_logs(user_id);
CREATE INDEX idx_progress_logs_commitment_id ON public.progress_logs(commitment_id);

-- Hub admins can view all progress logs
CREATE POLICY "Hub admins can view all progress logs"
ON public.progress_logs
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'hub_admin'
  )
);