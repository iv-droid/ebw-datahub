-- Canonical onboarding rescue
-- Data Hub becomes sole source of truth for lite assessment onboarding

create extension if not exists pgcrypto;

create table if not exists public.canonical_onboarding_users (
  canonical_user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  satellite_user_id uuid unique,
  visible_badge_level text not null default 'LEVEL_2',
  activation_status text not null default 'pending',
  activated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint canonical_onboarding_users_activation_status_check check (activation_status in ('pending','succeeded','failed'))
);

create table if not exists public.external_identity_mappings (
  id uuid primary key default gen_random_uuid(),
  canonical_user_id uuid not null references public.canonical_onboarding_users(canonical_user_id) on delete cascade,
  system_name text not null,
  external_user_id text not null,
  external_email text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (system_name, external_user_id)
);

create table if not exists public.lite_assessment_submissions (
  assessment_id uuid primary key default gen_random_uuid(),
  canonical_user_id uuid not null references public.canonical_onboarding_users(canonical_user_id) on delete cascade,
  submission_idempotency_key text not null unique,
  source_system text not null default 'satellite',
  assessment_version text not null default 'lite-v1',
  payload jsonb not null,
  assessment_status text not null default 'persisted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lite_assessment_submissions_status_check check (assessment_status in ('persisted','failed'))
);

create table if not exists public.user_onboarding_state (
  canonical_user_id uuid primary key references public.canonical_onboarding_users(canonical_user_id) on delete cascade,
  latest_assessment_id uuid references public.lite_assessment_submissions(assessment_id) on delete set null,
  assessment_status text not null default 'pending',
  activation_status text not null default 'pending',
  visible_badge_level text,
  visible_badge_status text not null default 'pending',
  provisioning_requested boolean not null default false,
  provisioning_request_id uuid,
  profile_provisioning_status text not null default 'pending',
  wallet_provisioning_status text not null default 'pending',
  dashboard_provisioning_status text not null default 'pending',
  core_experiences_ready boolean not null default false,
  last_failed_step text,
  last_error_code text,
  last_error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_onboarding_assessment_status_check check (assessment_status in ('pending','persisted','failed')),
  constraint user_onboarding_activation_status_check check (activation_status in ('pending','succeeded','failed')),
  constraint user_onboarding_visible_badge_status_check check (visible_badge_status in ('pending','succeeded','failed')),
  constraint user_onboarding_profile_status_check check (profile_provisioning_status in ('pending','requested','succeeded','failed')),
  constraint user_onboarding_wallet_status_check check (wallet_provisioning_status in ('pending','requested','succeeded','failed')),
  constraint user_onboarding_dashboard_status_check check (dashboard_provisioning_status in ('pending','requested','succeeded','failed'))
);

create table if not exists public.provisioning_requests (
  provisioning_request_id uuid primary key default gen_random_uuid(),
  canonical_user_id uuid not null references public.canonical_onboarding_users(canonical_user_id) on delete cascade,
  request_source text not null default 'submit-lite-assessment',
  idempotency_key text not null unique,
  profile_status text not null default 'requested',
  wallet_status text not null default 'requested',
  dashboard_status text not null default 'requested',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint provisioning_profile_status_check check (profile_status in ('requested','succeeded','failed')),
  constraint provisioning_wallet_status_check check (wallet_status in ('requested','succeeded','failed')),
  constraint provisioning_dashboard_status_check check (dashboard_status in ('requested','succeeded','failed'))
);

create index if not exists idx_canonical_onboarding_users_satellite_user_id on public.canonical_onboarding_users(satellite_user_id);
create index if not exists idx_external_identity_mappings_canonical_user_id on public.external_identity_mappings(canonical_user_id);
create index if not exists idx_lite_assessment_submissions_canonical_user_id on public.lite_assessment_submissions(canonical_user_id);
create index if not exists idx_provisioning_requests_canonical_user_id on public.provisioning_requests(canonical_user_id);

alter table public.canonical_onboarding_users enable row level security;
alter table public.external_identity_mappings enable row level security;
alter table public.lite_assessment_submissions enable row level security;
alter table public.user_onboarding_state enable row level security;
alter table public.provisioning_requests enable row level security;

create policy if not exists "Users can view own canonical onboarding user"
on public.canonical_onboarding_users for select using (canonical_user_id = auth.uid());

create policy if not exists "Users can view own identity mappings"
on public.external_identity_mappings for select using (canonical_user_id = auth.uid());

create policy if not exists "Users can view own lite assessments"
on public.lite_assessment_submissions for select using (canonical_user_id = auth.uid());

create policy if not exists "Users can view own onboarding state"
on public.user_onboarding_state for select using (canonical_user_id = auth.uid());

create policy if not exists "Users can view own provisioning requests"
on public.provisioning_requests for select using (canonical_user_id = auth.uid());

create policy if not exists "Hub admins manage canonical onboarding users"
on public.canonical_onboarding_users for all using (public.has_role(auth.uid(), 'hub_admin'));

create policy if not exists "Hub admins manage identity mappings"
on public.external_identity_mappings for all using (public.has_role(auth.uid(), 'hub_admin'));

create policy if not exists "Hub admins manage lite assessments"
on public.lite_assessment_submissions for all using (public.has_role(auth.uid(), 'hub_admin'));

create policy if not exists "Hub admins manage onboarding state"
on public.user_onboarding_state for all using (public.has_role(auth.uid(), 'hub_admin'));

create policy if not exists "Hub admins manage provisioning requests"
on public.provisioning_requests for all using (public.has_role(auth.uid(), 'hub_admin'));

create or replace function public.set_updated_at_onboarding()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_canonical_onboarding_users_updated_at before update on public.canonical_onboarding_users
for each row execute function public.set_updated_at_onboarding();

create trigger trg_external_identity_mappings_updated_at before update on public.external_identity_mappings
for each row execute function public.set_updated_at_onboarding();

create trigger trg_lite_assessment_submissions_updated_at before update on public.lite_assessment_submissions
for each row execute function public.set_updated_at_onboarding();

create trigger trg_user_onboarding_state_updated_at before update on public.user_onboarding_state
for each row execute function public.set_updated_at_onboarding();

create trigger trg_provisioning_requests_updated_at before update on public.provisioning_requests
for each row execute function public.set_updated_at_onboarding();
