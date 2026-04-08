-- Create overnight_finds table for IV's automated discoveries
CREATE TABLE public.overnight_finds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  find_type TEXT NOT NULL DEFAULT 'opportunity',
  source TEXT,
  action_label TEXT DEFAULT 'View Details',
  action_data JSONB,
  priority INTEGER DEFAULT 5,
  is_read BOOLEAN DEFAULT false,
  is_actioned BOOLEAN DEFAULT false,
  actioned_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create recommendations_today table for daily priority actions
CREATE TABLE public.recommendations_today (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  recommendation_type TEXT NOT NULL DEFAULT 'action',
  build_flow TEXT,
  build_context JSONB,
  priority INTEGER DEFAULT 1,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  valid_for_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.overnight_finds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations_today ENABLE ROW LEVEL SECURITY;

-- RLS policies for overnight_finds
CREATE POLICY "Users can view their own overnight finds" 
ON public.overnight_finds FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own overnight finds" 
ON public.overnight_finds FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can insert overnight finds" 
ON public.overnight_finds FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own overnight finds" 
ON public.overnight_finds FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for recommendations_today
CREATE POLICY "Users can view their own recommendations" 
ON public.recommendations_today FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own recommendations" 
ON public.recommendations_today FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can insert recommendations" 
ON public.recommendations_today FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own recommendations" 
ON public.recommendations_today FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_overnight_finds_user_id ON public.overnight_finds(user_id);
CREATE INDEX idx_overnight_finds_created_at ON public.overnight_finds(created_at DESC);
CREATE INDEX idx_overnight_finds_is_read ON public.overnight_finds(is_read) WHERE is_read = false;
CREATE INDEX idx_recommendations_user_date ON public.recommendations_today(user_id, valid_for_date);
CREATE INDEX idx_recommendations_priority ON public.recommendations_today(priority);

-- Trigger for updated_at using existing function
CREATE TRIGGER update_overnight_finds_updated_at
BEFORE UPDATE ON public.overnight_finds
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_recommendations_today_updated_at
BEFORE UPDATE ON public.recommendations_today
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();