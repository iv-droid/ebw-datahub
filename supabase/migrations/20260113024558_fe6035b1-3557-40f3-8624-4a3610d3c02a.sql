-- Add alternate_emails column to testers table
ALTER TABLE public.testers 
ADD COLUMN alternate_emails text[] DEFAULT '{}';

-- Add comment for clarity
COMMENT ON COLUMN public.testers.alternate_emails IS 'Additional email addresses to send invitations to';