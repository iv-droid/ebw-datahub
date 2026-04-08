-- Create experts table for ONE Board marketplace
CREATE TABLE public.experts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Core info
  name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  bio TEXT,
  image_url TEXT,
  industry TEXT,
  location TEXT,
  hourly_rate INTEGER,
  expertise TEXT[] DEFAULT '{}',
  website_url TEXT,
  affiliate_code TEXT UNIQUE,
  is_available BOOLEAN DEFAULT true,
  email TEXT,
  
  -- Social proof
  testimonials JSONB DEFAULT '[]',
  rating DECIMAL(3,2),
  sessions_completed INTEGER DEFAULT 0,
  
  -- Media/portfolio
  video_intro_url TEXT,
  case_studies JSONB DEFAULT '[]',
  featured_work JSONB DEFAULT '[]',
  
  -- Certifications
  badge_level TEXT,
  belt_color TEXT,
  credentials TEXT[] DEFAULT '{}',
  verified_achievements JSONB DEFAULT '[]',
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.experts ENABLE ROW LEVEL SECURITY;

-- Public can view available experts (marketplace browsing)
CREATE POLICY "Anyone can view available experts"
ON public.experts
FOR SELECT
USING (is_available = true);

-- Users can view their own expert profile
CREATE POLICY "Users can view own expert profile"
ON public.experts
FOR SELECT
USING (user_id = auth.uid());

-- Users can create their own expert profile
CREATE POLICY "Users can create own expert profile"
ON public.experts
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Users can update their own expert profile
CREATE POLICY "Users can update own expert profile"
ON public.experts
FOR UPDATE
USING (user_id = auth.uid());

-- Users can delete their own expert profile
CREATE POLICY "Users can delete own expert profile"
ON public.experts
FOR DELETE
USING (user_id = auth.uid());

-- Hub admins can view all experts
CREATE POLICY "Hub admins can view all experts"
ON public.experts
FOR SELECT
USING (has_role(auth.uid(), 'hub_admin'));

-- Hub admins can manage all experts
CREATE POLICY "Hub admins can manage all experts"
ON public.experts
FOR ALL
USING (has_role(auth.uid(), 'hub_admin'));

-- Add updated_at trigger
CREATE TRIGGER update_experts_updated_at
BEFORE UPDATE ON public.experts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

-- Create index for common queries
CREATE INDEX idx_experts_user_id ON public.experts(user_id);
CREATE INDEX idx_experts_industry ON public.experts(industry);
CREATE INDEX idx_experts_is_available ON public.experts(is_available);
CREATE INDEX idx_experts_affiliate_code ON public.experts(affiliate_code);