-- Add zoom_link column to show_rsvps table for storing meeting information
ALTER TABLE public.show_rsvps ADD COLUMN zoom_link text DEFAULT NULL;