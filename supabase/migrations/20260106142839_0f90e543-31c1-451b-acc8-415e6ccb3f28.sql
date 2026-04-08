-- Create gift_cards table to track purchased and redeemed gift cards
CREATE TABLE public.gift_cards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  amount_cents INTEGER NOT NULL,
  purchased_by_email TEXT,
  recipient_email TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  gift_message TEXT,
  stripe_session_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, active, redeemed, expired
  redeemed_by UUID REFERENCES auth.users(id),
  redeemed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '1 year'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gift_cards ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view gift card by code for redemption"
ON public.gift_cards
FOR SELECT
USING (true);

CREATE POLICY "Hub admins can manage all gift cards"
ON public.gift_cards
FOR ALL
USING (has_role(auth.uid(), 'hub_admin'::app_role));

CREATE POLICY "Users can redeem gift cards"
ON public.gift_cards
FOR UPDATE
USING (
  status = 'active' 
  AND redeemed_by IS NULL 
  AND (expires_at IS NULL OR expires_at > now())
);

-- Create index for code lookups
CREATE INDEX idx_gift_cards_code ON public.gift_cards(code);
CREATE INDEX idx_gift_cards_status ON public.gift_cards(status);

-- Trigger to update updated_at
CREATE TRIGGER update_gift_cards_updated_at
BEFORE UPDATE ON public.gift_cards
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();