
-- Step 1: Backup table for seeded junk rows
CREATE TABLE IF NOT EXISTS public.daily_recommendations_backup_seeded AS
SELECT * FROM public.daily_recommendations
WHERE is_seeded = true AND source_agent IS NULL;

-- Step 2a: Preserved table for real agent-generated rows
CREATE TABLE IF NOT EXISTS public.daily_recommendations_preserved_agent AS
SELECT * FROM public.daily_recommendations
WHERE source_agent IS NOT NULL;

-- Step 2b: Preserved table for organic non-seeded rows
CREATE TABLE IF NOT EXISTS public.daily_recommendations_preserved_organic AS
SELECT * FROM public.daily_recommendations
WHERE is_seeded = false AND source_agent IS NULL;
