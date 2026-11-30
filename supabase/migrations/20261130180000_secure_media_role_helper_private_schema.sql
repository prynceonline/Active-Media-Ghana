-- Move the SECURITY DEFINER role-check helper out of the exposed public API schema.
-- Keep the helper available to authenticated RLS policies, but not to anon RPC callers.
create or replace function private.media_has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.media_profiles as p
    where p.user_id = auth.uid()
      and p.role = any(allowed_roles)
  );
$function$;

revoke all on function private.media_has_role(text[]) from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;
grant execute on function private.media_has_role(text[]) to authenticated, service_role;

-- Update every existing RLS policy that used the old public helper.
do $migration$
declare
  policy_row record;
  alter_sql text;
begin
  for policy_row in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (
        coalesce(qual, '') ilike '%media_has_role(%'
        or coalesce(with_check, '') ilike '%media_has_role(%'
      )
  loop
    alter_sql := format(
      'alter policy %I on %I.%I',
      policy_row.policyname,
      policy_row.schemaname,
      policy_row.tablename
    );

    if policy_row.qual is not null then
      alter_sql := alter_sql || format(
        ' using (%s)',
        replace(policy_row.qual, 'media_has_role(', 'private.media_has_role(')
      );
    end if;

    if policy_row.with_check is not null then
      alter_sql := alter_sql || format(
        ' with check (%s)',
        replace(policy_row.with_check, 'media_has_role(', 'private.media_has_role(')
      );
    end if;

    execute alter_sql;
  end loop;
end
$migration$;

drop function public.media_has_role(text[]);
