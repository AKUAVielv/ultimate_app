create role anon nologin; create role authenticated nologin;
create schema auth; create extension if not exists pgcrypto;
create table auth.users(id uuid primary key default gen_random_uuid(),email text unique,pw text,invited boolean default false,meta jsonb default '{}',created_at timestamptz default clock_timestamp());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.sub',true),'')::uuid $$;
grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
create publication supabase_realtime;
