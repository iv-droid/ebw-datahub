
ALTER TABLE hub_contacts ADD COLUMN attributed_to UUID REFERENCES auth.users(id);
ALTER TABLE hub_contacts ADD COLUMN attributed_code TEXT;

UPDATE hub_contacts 
SET attributed_to = '679af336-2c1b-4948-8547-e2b89a18d509',
    attributed_code = '679AF336'
WHERE source != 'ebw.one' OR source IS NULL;
