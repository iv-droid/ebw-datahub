-- Create public storage bucket for badge images
INSERT INTO storage.buckets (id, name, public)
VALUES ('badges', 'badges', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to all badge images
CREATE POLICY "Badge images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'badges');

-- Allow hub admins to manage badge images
CREATE POLICY "Hub admins can manage badge images"
ON storage.objects FOR ALL
USING (bucket_id = 'badges' AND has_role(auth.uid(), 'hub_admin'::app_role));