-- Create sponsored_memberships table to track all sponsored membership purchases
CREATE TABLE public.sponsored_memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stripe_session_id TEXT NOT NULL,
  sponsor_name TEXT,
  sponsor_email TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  recipient_name TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  recipient_country TEXT,
  tier TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency TEXT DEFAULT 'usd',
  status TEXT DEFAULT 'pending',
  redeemed_at TIMESTAMP WITH TIME ZONE,
  redeemed_by UUID,
  activation_code TEXT UNIQUE,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.sponsored_memberships ENABLE ROW LEVEL SECURITY;

-- Hub admins can manage all sponsored memberships
CREATE POLICY "Hub admins can manage all sponsored memberships"
ON public.sponsored_memberships
FOR ALL
USING (has_role(auth.uid(), 'hub_admin'::app_role));

-- Anyone can view by activation code for redemption
CREATE POLICY "Anyone can view sponsored membership by activation code"
ON public.sponsored_memberships
FOR SELECT
USING (activation_code IS NOT NULL);

-- Users can redeem sponsored memberships
CREATE POLICY "Users can redeem sponsored memberships"
ON public.sponsored_memberships
FOR UPDATE
USING (status = 'active' AND redeemed_by IS NULL);

-- Create index for faster lookups
CREATE INDEX idx_sponsored_memberships_activation_code ON public.sponsored_memberships(activation_code);
CREATE INDEX idx_sponsored_memberships_recipient_email ON public.sponsored_memberships(recipient_email);
CREATE INDEX idx_sponsored_memberships_status ON public.sponsored_memberships(status);

-- Add trigger for updated_at
CREATE TRIGGER update_sponsored_memberships_updated_at
BEFORE UPDATE ON public.sponsored_memberships
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();