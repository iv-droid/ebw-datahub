-- Downstream provisioning callback/linkage support

create table if not exists public.downstream_system_links (
  id uuid primary key default gen_random_uuid(),
  canonical_user_id uuid not null references public.canonical_onboarding_users(canonical_user_id) on delete cascade,
  system_name text not null,
  downstream_id text not null,
  status text not null default 'succeeded',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (system_name, downstream_id),
  unique (canonical_user_id, system_name)
);

alter table public.downstream_system_links enable row level security;

create policy if not exists "Users can view own downstream links"
on public.downstream_system_links for select using (canonical_user_id = auth.uid());

create policy if not exists "Hub admins manage downstream links"
on public.downstream_system_links for all using (public.has_role(auth.uid(), 'hub_admin'));

create index if not exists idx_downstream_system_links_canonical_user_id on public.downstream_system_links(canonical_user_id);

create trigger trg_downstream_system_links_updated_at before update on public.downstream_system_links
for each row execute function public.set_updated_at_onboarding();
