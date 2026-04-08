-- Allow authenticated users to upload to their own folder in assessment-documents
CREATE POLICY "Users can upload own assessment documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'assessment-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own assessment documents
CREATE POLICY "Users can update own assessment documents"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'assessment-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own assessment documents
CREATE POLICY "Users can delete own assessment documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'assessment-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);