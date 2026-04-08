-- Create show_requests table for ONETV hosting requests
CREATE TABLE public.show_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  expert_id UUID REFERENCES public.experts(id),
  
  -- Request details
  topic TEXT NOT NULL,
  description TEXT NOT NULL,
  offering TEXT NOT NULL,
  
  -- Scheduling preferences
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'bi-weekly', 'monthly', 'quarterly', 'yearly', 'one-time')),
  proposed_day TEXT,
  proposed_time TEXT,
  preferred_format TEXT DEFAULT 'zoom' CHECK (preferred_format IN ('live_video', 'zoom', 'other')),
  
  -- Status and workflow
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'approved_with_modifications', 'denied', 'scheduled')),
  admin_notes TEXT,
  denial_reason TEXT,
  modifications TEXT,
  
  -- Approval tracking
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  
  -- Scheduling result (after approval)
  scheduled_date DATE,
  scheduled_time TEXT,
  calendar_event_id TEXT,
  
  -- Preparation tracking
  preparation_submitted BOOLEAN DEFAULT false,
  photo_asset_url TEXT,
  zoom_link TEXT,
  preparation_notes TEXT,
  
  -- User preferences
  wants_to_list BOOLEAN DEFAULT true,
  wants_to_host BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.show_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own requests
CREATE POLICY "Users can view own show requests"
ON public.show_requests
FOR SELECT
USING (user_id = auth.uid());

-- Users can create their own requests
CREATE POLICY "Users can create show requests"
ON public.show_requests
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Users can update their own pending requests
CREATE POLICY "Users can update own pending requests"
ON public.show_requests
FOR UPDATE
USING (user_id = auth.uid() AND status = 'pending');

-- Hub admins can manage all requests
CREATE POLICY "Hub admins can manage all show requests"
ON public.show_requests
FOR ALL
USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_show_requests_updated_at
BEFORE UPDATE ON public.show_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

-- Create index for admin queue
CREATE INDEX idx_show_requests_status ON public.show_requests(status);
CREATE INDEX idx_show_requests_created_at ON public.show_requests(created_at DESC);