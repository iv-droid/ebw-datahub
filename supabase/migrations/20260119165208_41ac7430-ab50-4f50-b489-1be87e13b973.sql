-- Create storage bucket for video uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('user-videos', 'user-videos', false, 524288000)
ON CONFLICT (id) DO NOTHING;

-- RLS: Users can upload to their own folder
CREATE POLICY "Users can upload own videos"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'user-videos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- RLS: Users can view their own videos
CREATE POLICY "Users can view own videos"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'user-videos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- RLS: Users can delete their own videos
CREATE POLICY "Users can delete own videos"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'user-videos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- RLS: Hub admins can manage all videos
CREATE POLICY "Hub admins can manage all videos"
ON storage.objects
FOR ALL
USING (bucket_id = 'user-videos' AND has_role(auth.uid(), 'hub_admin'::app_role));