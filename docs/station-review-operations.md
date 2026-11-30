# MEDIA Ghana — first administrator and station review operations

## First staff administrator setup

The staff desk intentionally does not create privileged accounts. The current `media_profiles` table has no staff profiles, so sign-in will remain unavailable until the project owner provisions the first administrator.

1. In Supabase Dashboard → Authentication → Users, create or invite the intended staff account and confirm its email.
2. Copy that account's exact Auth user UUID.
3. As the project owner, open SQL Editor and run the following after replacing the two placeholders. Do not share the SQL editor session or any secret key.

```sql
insert into public.media_profiles (user_id, display_name, role)
select id, 'MEDIA Ghana Administrator', 'admin'
from auth.users
where id = 'REPLACE_WITH_AUTH_USER_UUID'::uuid
on conflict (user_id) do update
set display_name = excluded.display_name,
    role = 'admin';
```

4. Sign in at the staff desk. Create separate named staff accounts and assign only the minimum required role (editor, producer, presenter, advertiser, or viewer) using the owner-controlled Dashboard / SQL Editor workflow.
5. Do not expose the Supabase secret/service-role key in the browser, Wix page, repository, or this document.

## TV and radio station workflow

1. An editor submits a station from the TV channels or Radio tab. New submissions are stored as `pending` with `rights_confirmed = false`.
2. Open **Station approvals**. Check the broadcaster's official website and confirm the stream endpoint is controlled by, or authorised by, the broadcaster.
3. Open the HTTPS stream/destination and test playback on a device. A URL resolving successfully is not proof of rights, and a browser CORS failure is not definitive proof that a stream is offline.
4. Select **Approved (not public)** while the station is still being checked. Confirm rights only when the appropriate permission/authorisation evidence has been reviewed.
5. Set status to **Published** only after the stream has been checked and rights are confirmed. The database's existing public-read policy requires both `status = 'published'` and `rights_confirmed = true`.
6. Use **Disabled** to take a station out of the public catalogue without deleting its record.

## Operational safeguards

- Do not enter guessed, scraped, or unofficial stream URLs.
- Do not mark a station rights-confirmed solely because its stream is publicly reachable.
- Do not insert sample stations into production to make the player look populated.
- Preserve the current RLS policies. The browser uses only the Supabase publishable key; never add a secret key to client-side code.
- `wix/desk.html` is the repository's staff-desk source snapshot. A GitHub commit does not automatically publish or update a Wix page; deploy/sync the approved file through the existing Wix workflow separately.
