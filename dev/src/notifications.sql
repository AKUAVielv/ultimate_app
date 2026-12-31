-- Notifications. Safe to run again. Needs the "notify" function deployed. Change PROJECT-URL to the project's address.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- The devices each person allowed. Only the push services of the browsers are accepted as addresses.
create table if not exists public.push_subs (
  endpoint text primary key check (length(endpoint) < 1000 and endpoint ~ '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/'),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  tz text not null default 'Europe/Madrid' check (length(tz) < 60),
  seen_at timestamptz not null default now()
);
create index if not exists push_subs_user on public.push_subs (user_id);
-- What was already sent, so nothing arrives twice.
create table if not exists public.push_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null, day date not null, primary key (user_id, kind, day)
);
-- The sender's signature, made by the server the first time.
create table if not exists public.push_keys (id int primary key check (id = 1), pub text not null, priv jsonb not null);

alter table public.push_subs enable row level security;
alter table public.push_log enable row level security;
alter table public.push_keys enable row level security;
revoke all on public.push_subs, public.push_log, public.push_keys from anon, authenticated;
grant select, insert, update, delete on public.push_subs to authenticated;
grant select, insert, update, delete on public.push_subs, public.push_log, public.push_keys to service_role;
grant select on public.docs to service_role;
drop policy if exists push_subs_own on public.push_subs;
create policy push_subs_own on public.push_subs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- The clock proves who it is with a random key that never leaves the database.
do $$ begin if not exists (select 1 from vault.secrets where name = 'ua_cron') then
  perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'ua_cron'); end if; end $$;
create or replace function public.push_cron_ok(k text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'ua_cron' and decrypted_secret = k) $$;
revoke all on function public.push_cron_ok(text) from public, anon, authenticated;
grant execute on function public.push_cron_ok(text) to service_role;

select cron.schedule('ua-notify', '* * * * *', $$
  select net.http_post(url := 'PROJECT-URL/functions/v1/notify', body := '{}'::jsonb, timeout_milliseconds := 20000,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-ua-cron', (select decrypted_secret from vault.decrypted_secrets where name = 'ua_cron')))
  where exists (select 1 from public.push_subs) $$);
select cron.schedule('ua-notify-clean', '17 3 * * *', $$
  delete from public.push_log where day < current_date - 3;
  delete from cron.job_run_details where end_time < now() - interval '2 days' $$);
