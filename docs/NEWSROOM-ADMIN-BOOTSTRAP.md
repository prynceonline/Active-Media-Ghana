# First newsroom administrator bootstrap

The newsroom desk uses Supabase Auth and the `public.media_profiles` role table. There is intentionally no public staff-registration route and no administrator password is stored in this repository.

## 1. Create the first Auth user

Open the [Supabase Auth Users dashboard](https://supabase.com/dashboard/project/mftbsztcfxydadcyedup/auth/users) and create the first staff account using the administrator's own email address. Use a strong password and complete the email-confirmation step if enabled.

## 2. Assign the administrator role

Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/mftbsztcfxydadcyedup/sql/new). Replace the email placeholder below with the exact email used in step 1, then run the SQL:

```sql
do $$
declare
  target_email text := 'REPLACE_WITH_THE_ADMIN_EMAIL';
  target_user_id uuid;
  matching_users integer;
begin
  select count(*) into matching_users
  from auth.users
  where lower(email) = lower(target_email)
    and deleted_at is null;

  if matching_users <> 1 then
    raise exception 'Expected exactly one active Auth user for the supplied email; found %.', matching_users;
  end if;

  select id into target_user_id
  from auth.users
  where lower(email) = lower(target_email)
    and deleted_at is null;

  insert into public.media_profiles(user_id, display_name, role)
  values (target_user_id, 'MEDIA ACTIVE GHANA Administrator', 'admin')
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        role = 'admin';
end;
$$;
```

## 3. Sign in

Open [Newsroom Desk](https://prynceonline.github.io/Active-Media-Ghana/newsroom-desk.html) and sign in with that Auth account.

## 4. Add editors

Once the first administrator is active, create each staff member as a Supabase Auth user, then have the administrator assign their profile a role of `editor` in the Supabase Table Editor. Editors can create and manage only their own drafts and submit them for review. Only administrators can publish or archive stories.

## Security notes

- Never place a Supabase service-role key in browser code, GitHub Pages, or this repository.
- Do not share the administrator password in chat or commit it to source control.
- No staff account is currently provisioned in this project. The bootstrap steps above are required before the sign-in form can accept a newsroom operator.
- Public visitors can read published stories only; drafts and review items are staff-only.
