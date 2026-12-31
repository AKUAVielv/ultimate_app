-- Ultimate App: database setup. Paste all of this once in Supabase > SQL Editor > Run.
-- Safe to run again: it never deletes data.

create table if not exists public.docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 80),
  data jsonb not null,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, id)
);
create index if not exists docs_changes on public.docs (user_id, updated_at);

create table if not exists public.suggestions (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default clock_timestamp()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before insert or update on public.docs for each row execute function public.touch();
drop trigger if exists sug_touch on public.suggestions;
create trigger sug_touch before insert or update on public.suggestions for each row execute function public.touch();

-- The first account created is the owner: the only one who sees the suggestions inbox.
create or replace function public.first_is_admin() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  lock table public.admins in exclusive mode;
  if not exists (select 1 from public.admins) then insert into public.admins (user_id) values (new.id); end if;
  return new;
end $$;
revoke all on function public.first_is_admin() from public, anon, authenticated;
drop trigger if exists first_is_admin on auth.users;
create trigger first_is_admin after insert on auth.users for each row execute function public.first_is_admin();
insert into public.admins (user_id)
  select id from auth.users where not exists (select 1 from public.admins) order by created_at limit 1;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Everyone reads and writes only their own rows. Not even the owner reads other people's planners through the app.
alter table public.docs enable row level security;
alter table public.suggestions enable row level security;
alter table public.admins enable row level security;
revoke all on public.docs, public.suggestions, public.admins from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant select, insert, update on public.suggestions to authenticated;

drop policy if exists docs_own on public.docs;
create policy docs_own on public.docs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists sug_read on public.suggestions;
create policy sug_read on public.suggestions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists sug_add on public.suggestions;
create policy sug_add on public.suggestions for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists sug_edit on public.suggestions;
create policy sug_edit on public.suggestions for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));

-- Changes reach your other devices right away.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='docs') then
    alter publication supabase_realtime add table public.docs;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='suggestions') then
    alter publication supabase_realtime add table public.suggestions;
  end if;
end $$;

-- Google connection: only the server function reaches these two tables.
create table if not exists public.google_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  refresh text not null,
  email text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.google_states (
  state text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  verifier text not null,
  created_at timestamptz not null default now()
);
create index if not exists google_states_user on public.google_states (user_id);
alter table public.google_tokens enable row level security;
alter table public.google_states enable row level security;
revoke all on public.google_tokens, public.google_states from anon, authenticated;
grant select, insert, update, delete on public.google_tokens, public.google_states to service_role;
