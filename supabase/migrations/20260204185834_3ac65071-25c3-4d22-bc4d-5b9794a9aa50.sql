-- Create community_voices table for community feedback stream
CREATE TABLE public.community_voices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  display_name TEXT,
  message TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  is_approved BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  moderated_at TIMESTAMP WITH TIME ZONE,
  moderated_by UUID
);

-- Add comment
COMMENT ON TABLE public.community_voices IS 'Community feedback stream for sharing challenges and getting support';

-- Enable RLS
ALTER TABLE public.community_voices ENABLE ROW LEVEL SECURITY;

-- Anyone can read approved messages
CREATE POLICY "Anyone can view approved messages"
ON public.community_voices
FOR SELECT
USING (is_approved = true);

-- Authenticated users can also see their own pending messages
CREATE POLICY "Users can view their own messages"
ON public.community_voices
FOR SELECT
USING (auth.uid() = user_id);

-- Authenticated users can submit messages
CREATE POLICY "Authenticated users can submit messages"
ON public.community_voices
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Hub admins can update (moderate) messages
CREATE POLICY "Hub admins can moderate messages"
ON public.community_voices
FOR UPDATE
USING (public.has_role(auth.uid(), 'hub_admin'));

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_voices;