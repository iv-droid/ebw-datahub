-- Create storage bucket for assessment PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES ('assessment-documents', 'assessment-documents', false)
ON CONFLICT (id) DO NOTHING;

-- RLS: Hub admins can manage all documents
CREATE POLICY "Hub admins can manage assessment documents"
ON storage.objects
FOR ALL
USING (bucket_id = 'assessment-documents' AND has_role(auth.uid(), 'hub_admin'::app_role));

-- RLS: Users can view their own documents (by folder path matching user_id)
CREATE POLICY "Users can view own assessment documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'assessment-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Add pdf_url column to assessment_data to link parsed data to original PDF
ALTER TABLE public.assessment_data 
ADD COLUMN IF NOT EXISTS pdf_url text,
ADD COLUMN IF NOT EXISTS pdf_filename text,
ADD COLUMN IF NOT EXISTS parsed_at timestamp with time zone;