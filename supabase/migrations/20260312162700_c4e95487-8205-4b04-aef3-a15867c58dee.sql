
ALTER TABLE public.network_profiles
ADD COLUMN IF NOT EXISTS generated_site_content JSONB DEFAULT NULL,
ADD COLUMN IF NOT EXISTS site_template_type TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS site_generated_at TIMESTAMPTZ DEFAULT NULL,
ADD COLUMN IF NOT EXISTS site_generated_by TEXT DEFAULT NULL;

COMMENT ON COLUMN public.network_profiles.generated_site_content IS 'Structured site content from IV: hero, about, offer, cta, contact sections';
COMMENT ON COLUMN public.network_profiles.site_template_type IS 'Template type: consultant, product, creative, professional';
COMMENT ON COLUMN public.network_profiles.site_generated_at IS 'When the site was last generated';
COMMENT ON COLUMN public.network_profiles.site_generated_by IS 'Which agent generated the site';
