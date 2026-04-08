-- Create assessment_data table to store full Blueprint assessment details
CREATE TABLE public.assessment_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'p2-blueprint',
  
  -- Core scores
  overall_score INTEGER,
  vision_score INTEGER,
  deal_maker_score INTEGER,
  current_state_score INTEGER,
  access_level_score INTEGER,
  coachability_score INTEGER,
  funding_readiness_score INTEGER,
  business_development_score INTEGER,
  
  -- Assessment qualitative data
  the_one TEXT,
  legacy_statement TEXT,
  strengths TEXT[],
  growth_areas TEXT[],
  action_items TEXT[],
  
  -- Business info
  business_name TEXT,
  business_description TEXT,
  headline TEXT,
  industry TEXT,
  location TEXT,
  website_url TEXT,
  
  -- Goals and funding
  vision TEXT,
  goals_12_months TEXT,
  goals_5_years TEXT,
  target_revenue TEXT,
  prior_raise TEXT,
  raising_amount TEXT,
  target_timeline TEXT,
  
  -- Assessment status
  status TEXT DEFAULT 'imported',
  progress_percentage INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  raw_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.assessment_data ENABLE ROW LEVEL SECURITY;

-- Users can view their own assessment data
CREATE POLICY "Users can view own assessment data"
ON public.assessment_data
FOR SELECT
USING (user_id = auth.uid());

-- Hub admins can view all assessment data
CREATE POLICY "Hub admins can view all assessment data"
ON public.assessment_data
FOR SELECT
USING (has_role(auth.uid(), 'hub_admin'));

-- Create index for fast lookups
CREATE INDEX idx_assessment_data_user_id ON public.assessment_data(user_id);

-- Add updated_at trigger
CREATE TRIGGER update_assessment_data_updated_at
  BEFORE UPDATE ON public.assessment_data
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();