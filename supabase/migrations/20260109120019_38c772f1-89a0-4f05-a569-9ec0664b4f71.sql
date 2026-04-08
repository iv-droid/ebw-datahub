-- Create table for show RSVPs
CREATE TABLE public.show_rsvps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  show_id TEXT NOT NULL,
  show_title TEXT NOT NULL,
  show_day TEXT NOT NULL,
  show_time TEXT NOT NULL,
  seat_limit INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  cancelled_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, show_id)
);

-- Create table for waitlist entries
CREATE TABLE public.show_waitlist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  show_id TEXT NOT NULL,
  show_title TEXT NOT NULL,
  show_day TEXT NOT NULL,
  show_time TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 1,
  notified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, show_id)
);

-- Enable RLS
ALTER TABLE public.show_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.show_waitlist ENABLE ROW LEVEL SECURITY;

-- RLS policies for show_rsvps
CREATE POLICY "Users can view their own RSVPs" 
ON public.show_rsvps FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own RSVPs" 
ON public.show_rsvps FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own RSVPs" 
ON public.show_rsvps FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own RSVPs" 
ON public.show_rsvps FOR DELETE 
USING (auth.uid() = user_id);

-- Allow reading aggregate RSVP counts (for showing spots taken)
CREATE POLICY "Anyone can count RSVPs per show"
ON public.show_rsvps FOR SELECT
USING (true);

-- RLS policies for show_waitlist
CREATE POLICY "Users can view their own waitlist entries" 
ON public.show_waitlist FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own waitlist entries" 
ON public.show_waitlist FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own waitlist entries" 
ON public.show_waitlist FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own waitlist entries" 
ON public.show_waitlist FOR DELETE 
USING (auth.uid() = user_id);

-- Function to calculate waitlist position
CREATE OR REPLACE FUNCTION public.get_waitlist_position()
RETURNS TRIGGER AS $$
BEGIN
  NEW.position := (
    SELECT COALESCE(MAX(position), 0) + 1 
    FROM public.show_waitlist 
    WHERE show_id = NEW.show_id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to auto-set waitlist position
CREATE TRIGGER set_waitlist_position
BEFORE INSERT ON public.show_waitlist
FOR EACH ROW
EXECUTE FUNCTION public.get_waitlist_position();

-- Enable realtime for both tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.show_rsvps;
ALTER PUBLICATION supabase_realtime ADD TABLE public.show_waitlist;