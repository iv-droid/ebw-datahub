-- Add credit cost column to show_rsvps to track what was charged
ALTER TABLE public.show_rsvps 
ADD COLUMN IF NOT EXISTS credits_charged integer DEFAULT 0;

-- Add no-show penalty tracking
ALTER TABLE public.show_rsvps 
ADD COLUMN IF NOT EXISTS no_show_penalty_applied boolean DEFAULT false;

-- Insert the RSVP credit cost config (10 credits = ~$2 value, 90%+ margin on virtual attendance)
INSERT INTO public.ecosystem_config (config_key, config_value, category, description)
VALUES (
  'credit_burn_show_rsvp', 
  '{"amount": 10}'::jsonb, 
  'credits',
  'Credits charged for RSVP to ONE TV shows (10 credits). No-show penalty is separate at 50 credits.'
)
ON CONFLICT (config_key) DO UPDATE 
SET config_value = EXCLUDED.config_value,
    description = EXCLUDED.description;