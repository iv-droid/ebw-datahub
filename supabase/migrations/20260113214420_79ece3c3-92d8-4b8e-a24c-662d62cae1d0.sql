
-- A) Add cash_on_hand column to business_config for runway calculations
ALTER TABLE public.business_config 
ADD COLUMN IF NOT EXISTS cash_on_hand numeric NOT NULL DEFAULT 0;

-- Add comment for clarity
COMMENT ON COLUMN public.business_config.cash_on_hand IS 'Starting cash position for runway calculations';

-- Index for queries filtering by cash position
CREATE INDEX IF NOT EXISTS idx_business_config_cash_on_hand ON public.business_config (user_id, cash_on_hand);
