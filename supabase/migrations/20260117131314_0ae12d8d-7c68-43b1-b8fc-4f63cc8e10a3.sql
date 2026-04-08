-- Drop existing tables to recreate with refined schema
DROP TABLE IF EXISTS public.overnight_finds CASCADE;
DROP TABLE IF EXISTS public.recommendations_today CASCADE;

-- Create overnight_finds with refined V1 schema
CREATE TABLE public.overnight_finds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  summary TEXT, -- 1-2 lines explanation
  category TEXT NOT NULL DEFAULT 'learning', -- contracts | capital | sales | learning | partnerships | platform
  source TEXT, -- optional URL or reference
  cta_label TEXT NOT NULL DEFAULT 'View Details',
  cta_action JSONB DEFAULT '{}', -- { mode:"BUILD", context:"OVERNIGHT_FINDS", action:"DRAFT_OUTREACH", payload:{} }
  confidence NUMERIC(3,2) CHECK (confidence >= 0 AND confidence <= 1), -- 0-1 optional
  status TEXT NOT NULL DEFAULT 'new', -- new | viewed | accepted | dismissed
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create daily_recommendations with refined V1 schema
CREATE TABLE public.daily_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  why TEXT, -- 1 line explanation
  priority INTEGER NOT NULL DEFAULT 1 CHECK (priority >= 1 AND priority <= 3), -- 1-3
  cta_label TEXT NOT NULL DEFAULT 'Start',
  cta_action JSONB DEFAULT '{}', -- JSON payload to open the right build flow
  date_for DATE NOT NULL DEFAULT CURRENT_DATE, -- key for "today"
  status TEXT NOT NULL DEFAULT 'new', -- new | viewed | started | completed | dismissed
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.overnight_finds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS policies for overnight_finds
CREATE POLICY "Users can view their own overnight finds" 
ON public.overnight_finds FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own overnight finds" 
ON public.overnight_finds FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own overnight finds" 
ON public.overnight_finds FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own overnight finds" 
ON public.overnight_finds FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for daily_recommendations
CREATE POLICY "Users can view their own recommendations" 
ON public.daily_recommendations FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own recommendations" 
ON public.daily_recommendations FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own recommendations" 
ON public.daily_recommendations FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own recommendations" 
ON public.daily_recommendations FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_overnight_finds_user_status ON public.overnight_finds(user_id, status);
CREATE INDEX idx_overnight_finds_expires ON public.overnight_finds(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_daily_recommendations_user_date ON public.daily_recommendations(user_id, date_for);
CREATE INDEX idx_daily_recommendations_priority ON public.daily_recommendations(priority);