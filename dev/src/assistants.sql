-- Assistants such as Claude sign in through Supabase's OAuth server. Their tokens only work in the "mcp" function, never directly on the tables.
do $$ declare t text; begin
  foreach t in array array['docs','suggestions','push_subs'] loop
    execute format('drop policy if exists app_only on public.%I', t);
    execute format('create policy app_only on public.%I as restrictive for all to authenticated using (((select auth.jwt()) ->> ''client_id'') is null) with check (((select auth.jwt()) ->> ''client_id'') is null)', t);
  end loop; end $$;

-- The connector's function saves with the service role, always limited to the signed-in person.
grant insert, update on public.docs to service_role;
