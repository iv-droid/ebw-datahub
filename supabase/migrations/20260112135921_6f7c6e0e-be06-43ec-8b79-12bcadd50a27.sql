-- Add ONEBOARD listing and ONETV hosting fields to experts table
-- Business Logic: If wants_to_host_onetv = true, wants_to_list_oneboard MUST be true
-- However, wants_to_list_oneboard can be true independently

ALTER TABLE public.experts
ADD COLUMN IF NOT EXISTS wants_to_list_oneboard boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS wants_to_host_onetv boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS listing_preference_set_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS hosting_preference_set_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS scheduler_handoff_pending boolean DEFAULT false;

-- Add comments for documentation
COMMENT ON COLUMN public.experts.wants_to_list_oneboard IS 'Whether expert wants to list and sell on the ONEBOARD marketplace';
COMMENT ON COLUMN public.experts.wants_to_host_onetv IS 'Whether expert wants to host shows on ONETV. If true, wants_to_list_oneboard must also be true';
COMMENT ON COLUMN public.experts.listing_preference_set_at IS 'Timestamp when listing preference was confirmed';
COMMENT ON COLUMN public.experts.hosting_preference_set_at IS 'Timestamp when hosting preference was confirmed';
COMMENT ON COLUMN public.experts.scheduler_handoff_pending IS 'Flag indicating this expert needs handoff to scheduler agent for show booking';