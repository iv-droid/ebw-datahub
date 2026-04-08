
-- Update Cassie Omohundro
UPDATE network_profiles SET 
  photo_url = 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/cassie-omohundro.jpeg', 
  has_photo = true, is_certified = true, certification_status = 'certified', 
  investor_visible = true, onboarding_status = 'complete'
WHERE user_id = '1785e940-40ac-49a3-9b21-c3ea6c68f723';

-- Update Emily Kahn
UPDATE network_profiles SET 
  photo_url = 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/emily-kahn.jpeg', 
  has_photo = true, is_certified = true, certification_status = 'certified', 
  investor_visible = true, onboarding_status = 'complete'
WHERE user_id = 'dbc4f055-36fb-4caa-99d1-9c0dd0cb1dcb';

-- Update Erna Telalovic
UPDATE network_profiles SET 
  photo_url = 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/erna-telalovic.png', 
  has_photo = true, display_name = 'erna-telalovic',
  is_certified = true, certification_status = 'certified', 
  investor_visible = true, onboarding_status = 'complete'
WHERE user_id = 'f769c35b-65dc-4bc6-83b1-d16d123cb547';

UPDATE profiles SET full_name = 'Erna Telalovic' WHERE id = 'f769c35b-65dc-4bc6-83b1-d16d123cb547';

-- Update Shirley Perez
UPDATE network_profiles SET 
  is_certified = true, certification_status = 'certified', 
  investor_visible = true, onboarding_status = 'complete'
WHERE user_id = '264aa406-b0d7-4a21-81b6-1c444b913d4d';

-- Create Erin Vanderveldt network_profile
INSERT INTO network_profiles (user_id, display_name, user_type, belt_color, badge_level, photo_url, is_active, onboarding_status, membership_tier, investor_visible, is_certified, certification_status)
VALUES ('f756381a-078e-4523-ada8-c526029d0517', 'erin-vanderveldt', 'entrepreneur_serial', 'green', 'leading', 'https://ggymfztavwgwitnqbkcd.supabase.co/storage/v1/object/public/profile-images/erin-vanderveldt.jpeg', true, 'complete', 'certified', true, true, 'certified')
ON CONFLICT (user_id, display_name) DO UPDATE SET
  photo_url = EXCLUDED.photo_url,
  is_certified = true,
  certification_status = 'certified',
  investor_visible = true,
  onboarding_status = 'complete';

INSERT INTO profile_privacy (user_id, visibility_level)
VALUES ('f756381a-078e-4523-ada8-c526029d0517', 'public')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
VALUES ('f756381a-078e-4523-ada8-c526029d0517', 75, 75, 0, 0)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO wallet_transactions (user_id, type, amount, credits, description, reference_type, claimed, claimed_at)
VALUES ('f756381a-078e-4523-ada8-c526029d0517', 'credit', 0, 75, 'BANXX Account Created + Assessment Bonus', 'banxx_account_setup', true, now());

INSERT INTO wallet_balances (user_id, credits, lifetime_credits, cash_balance, lifetime_earnings)
VALUES 
  ('1785e940-40ac-49a3-9b21-c3ea6c68f723', 75, 75, 0, 0),
  ('dbc4f055-36fb-4caa-99d1-9c0dd0cb1dcb', 75, 75, 0, 0),
  ('f769c35b-65dc-4bc6-83b1-d16d123cb547', 75, 75, 0, 0),
  ('264aa406-b0d7-4a21-81b6-1c444b913d4d', 75, 75, 0, 0)
ON CONFLICT (user_id) DO NOTHING;
