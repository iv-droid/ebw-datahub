
-- Add pack_name column to gift_cards table for abstracted credit display
ALTER TABLE public.gift_cards 
ADD COLUMN IF NOT EXISTS pack_name TEXT;

-- Add comment explaining the column
COMMENT ON COLUMN public.gift_cards.pack_name IS 'Display name for the gift card pack (e.g., Starter Pack, Boost Pack) - abstracts dollar amounts';

-- Update existing gift cards with pack names based on amount
UPDATE public.gift_cards
SET pack_name = CASE
  WHEN amount_cents <= 2500 THEN 'Starter Pack'
  WHEN amount_cents <= 5000 THEN 'Boost Pack'
  WHEN amount_cents <= 10000 THEN 'Power Pack'
  WHEN amount_cents <= 25000 THEN 'Elite Pack'
  ELSE 'Premium Pack'
END
WHERE pack_name IS NULL;
