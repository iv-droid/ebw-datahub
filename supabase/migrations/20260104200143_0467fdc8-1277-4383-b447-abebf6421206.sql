-- Create accountability partner preferences table
CREATE TABLE public.accountability_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  -- Email personas (can choose multiple)
  receive_from_iv BOOLEAN NOT NULL DEFAULT false,
  receive_from_mentor_iv BOOLEAN NOT NULL DEFAULT true,
  receive_from_pam BOOLEAN NOT NULL DEFAULT false,
  -- Frequency preferences
  email_frequency TEXT NOT NULL DEFAULT 'daily' CHECK (email_frequency IN ('daily', 'weekly', 'monthly')),
  -- Reminder types
  reminder_goals BOOLEAN NOT NULL DEFAULT true,
  reminder_progress BOOLEAN NOT NULL DEFAULT true,
  reminder_motivation BOOLEAN NOT NULL DEFAULT true,
  reminder_accountability BOOLEAN NOT NULL DEFAULT true,
  -- Preferred send time (hour in user's timezone)
  preferred_hour INTEGER DEFAULT 8 CHECK (preferred_hour >= 0 AND preferred_hour <= 23),
  timezone TEXT DEFAULT 'America/New_York',
  -- Status
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_email_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.accountability_preferences ENABLE ROW LEVEL SECURITY;

-- Users can view their own preferences
CREATE POLICY "Users can view their own accountability preferences"
ON public.accountability_preferences
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own preferences
CREATE POLICY "Users can insert their own accountability preferences"
ON public.accountability_preferences
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own preferences
CREATE POLICY "Users can update their own accountability preferences"
ON public.accountability_preferences
FOR UPDATE
USING (auth.uid() = user_id);

-- Create trigger for timestamp updates (using existing function)
CREATE TRIGGER update_accountability_preferences_updated_at
BEFORE UPDATE ON public.accountability_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();