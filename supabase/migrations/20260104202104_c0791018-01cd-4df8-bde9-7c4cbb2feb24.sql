-- Create table to store sent accountability messages for dashboard display
CREATE TABLE public.accountability_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  persona TEXT NOT NULL CHECK (persona IN ('iv', 'mentor_iv', 'pam')),
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.accountability_messages ENABLE ROW LEVEL SECURITY;

-- Users can view their own messages
CREATE POLICY "Users can view own accountability messages"
ON public.accountability_messages
FOR SELECT
USING (auth.uid() = user_id);

-- Users can mark their messages as read
CREATE POLICY "Users can update own accountability messages"
ON public.accountability_messages
FOR UPDATE
USING (auth.uid() = user_id);

-- Create index for quick lookup of today's message
CREATE INDEX idx_accountability_messages_user_sent 
ON public.accountability_messages(user_id, sent_at DESC);