-- Add workspace activation columns to network_profiles
-- This tracks when a user crosses the threshold from "exploring" to "this is mine"

ALTER TABLE public.network_profiles 
ADD COLUMN IF NOT EXISTS workspace_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS workspace_enabled_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS ai_usage_credits_used integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS ai_usage_last_reset timestamp with time zone;

-- Add comment explaining the purpose
COMMENT ON COLUMN public.network_profiles.workspace_enabled IS 'Whether the user has activated their own EBW AI Gateway workspace';
COMMENT ON COLUMN public.network_profiles.workspace_enabled_at IS 'Timestamp when workspace was enabled - irreversible';
COMMENT ON COLUMN public.network_profiles.ai_usage_credits_used IS 'Credits consumed this period for metering';
COMMENT ON COLUMN public.network_profiles.ai_usage_last_reset IS 'Last time usage credits were reset';

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_network_profiles_workspace_enabled 
ON public.network_profiles(user_id) WHERE workspace_enabled = true;