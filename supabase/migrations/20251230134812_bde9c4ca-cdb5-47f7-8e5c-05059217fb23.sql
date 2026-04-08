-- Add FoundHers50 column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN foundhers50 BOOLEAN DEFAULT false;

-- Create an index for faster lookups
CREATE INDEX idx_profiles_foundhers50 ON public.profiles(foundhers50) WHERE foundhers50 = true;