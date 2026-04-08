-- Add unique constraint on user_id for upsert operations
ALTER TABLE public.experts ADD CONSTRAINT experts_user_id_unique UNIQUE (user_id);