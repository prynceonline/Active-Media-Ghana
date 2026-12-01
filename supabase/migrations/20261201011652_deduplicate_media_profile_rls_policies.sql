-- Remove overlapping permissive policies on media_profiles while preserving access.
-- A signed-in user may create only their own viewer profile; admins may create profiles.
-- Only admins may update or delete profiles; users and admins retain the existing read rule.
begin;

drop policy if exists profiles_admin_manage on public.media_profiles;
drop policy if exists profiles_insert_self_viewer on public.media_profiles;

create policy profiles_insert_self_or_admin
on public.media_profiles
for insert
to authenticated
with check (
  ((select auth.uid()) = user_id and role = 'viewer')
  or private.media_has_role(array['admin']::text[])
);

create policy profiles_update_admin
on public.media_profiles
for update
to authenticated
using (private.media_has_role(array['admin']::text[]))
with check (private.media_has_role(array['admin']::text[]));

create policy profiles_delete_admin
on public.media_profiles
for delete
to authenticated
using (private.media_has_role(array['admin']::text[]));

commit;
