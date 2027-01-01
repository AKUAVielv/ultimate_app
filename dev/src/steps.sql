-- Automatic steps: each person's private address. Only a fingerprint of it is kept, so nobody can read it from here. Safe to run again. Needs the "steps" function deployed.
create table if not exists public.step_links (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  hash text not null unique check (hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
alter table public.step_links enable row level security;
revoke all on public.step_links from anon, authenticated;
grant select (user_id, created_at, seen_at), insert (user_id, hash), delete on public.step_links to authenticated;
grant select, update on public.step_links to service_role;
drop policy if exists step_links_own on public.step_links;
create policy step_links_own on public.step_links for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists app_only on public.step_links;
create policy app_only on public.step_links as restrictive for all to authenticated
  using (((select auth.jwt()) ->> 'client_id') is null) with check (((select auth.jwt()) ->> 'client_id') is null);
