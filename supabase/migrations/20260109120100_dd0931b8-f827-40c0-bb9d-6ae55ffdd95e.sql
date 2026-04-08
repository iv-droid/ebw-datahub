-- Fix overlapping RLS policies by dropping and recreating with cleaner logic
DROP POLICY IF EXISTS "Users can view their own RSVPs" ON public.show_rsvps;
DROP POLICY IF EXISTS "Anyone can count RSVPs per show" ON public.show_rsvps;

-- Allow authenticated users to view all RSVPs (needed to count seats taken)
CREATE POLICY "Authenticated users can view RSVPs for seat counts" 
ON public.show_rsvps FOR SELECT 
USING (auth.uid() IS NOT NULL);