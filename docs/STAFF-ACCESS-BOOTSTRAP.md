# First administrator and staff access bootstrap

The protected Wix Staff Desk uses Supabase Auth plus `public.media_profiles`. A valid Auth session alone is not sufficient: each staff user must have a profile whose role is assigned by an administrator.

## Verified deployment state (1 December 2026)

- Supabase Auth users: **0**
- `public.media_profiles` rows: **0**
- Existing desk sign-in checks for a profile and signs out accounts without one.
- RLS role checks use `private.media_has_role(...)`; newsroom writes remain restricted to authorised roles.
- The database currently has no administrator identity. Do not disable RLS, add public write policies, or expose a service-role key to solve this.

## Bootstrap the first administrator

This is a one-time owner action. It requires access to the Supabase project dashboard.

1. Open the [MEDIA Supabase Authentication users page](https://supabase.com/dashboard/project/mftbsztcfxydadcyedup/auth/users).
2. Invite the actual owner/staff email address. Complete the invitation and sign in once through the protected Staff Desk.
3. Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/mftbsztcfxydadcyedup/sql/new).
4. Replace `OWNER_EMAIL_HERE` below with the exact email address that was invited. Run this once as the project database owner:

```sql
do $$
declare
  target_user_id uuid;
begin
  select id into target_user_id
  from auth.users
  where lower(email) = lower('OWNER_EMAIL_HERE')
  limit 1;

  if target_user_id is null then
    raise exception 'No invited Auth user found for the supplied email.';
  end if;

  if exists (select 1 from public.media_profiles where role = 'admin') then
    raise exception 'An administrator profile already exists; use normal administrator-managed staff onboarding.';
  end if;

  insert into public.media_profiles (user_id, display_name, role)
  values (target_user_id, 'MEDIA Ghana Administrator', 'admin')
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        role = excluded.role;
end $$;
```

5. Sign out and sign back in at the Staff Desk. Confirm the desk displays the administrator role and that the News Intelligence tab loads.
6. Create subsequent staff accounts through the approved administrator workflow. Assign only the minimum role needed: editor, producer or viewer.

## Security notes

- Never place the Supabase service-role key in `wix/desk.html`, browser JavaScript, GitHub Pages or a public environment variable.
- Do not grant anonymous access to staff tables or remove RLS policies.
- A publisher feed being technically reachable does not grant republication rights.
- A collected lead is not an article. Keep drafts unpublished until factual checks, attribution, editorial approval and any required rights review are complete.
- If the first administrator already exists, stop and use the normal staff-management process instead of rerunning the bootstrap.

## Verification

After bootstrap, test with an authorised owner account:
- Sign-in and sign-out work.
- The profile role is shown correctly.
- Editors can access the newsroom queue and approved editorial actions.
- Producers remain read-only for editorial decisions.
- Anonymous visitors cannot read unpublished leads, source candidates or collection logs.
- Public articles remain limited to records whose status is `published`.
