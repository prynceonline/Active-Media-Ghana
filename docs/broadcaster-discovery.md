# Ghana broadcaster discovery and verification

## What this module does

The staff desk's **Station discovery** area maintains a private directory of official broadcaster destinations and source evidence. It is separate from the public TV/radio catalogue.

The directory records:
- media type, station name, group, frequency and region;
- official website and official listening / viewing page;
- the NCA regulatory reference;
- a direct HTTPS stream URL only when a reviewer has obtained and checked one;
- verification status, permission status, reviewer notes and promotion history.

## Initial official-source candidates

The first eight candidate records are from The Multimedia Group's official live directory:
- Radio: Joy FM, Adom FM, Hitz FM, Asempa FM, Luv FM and Nhyira FM.
- Television: Joy News and Adom TV.

The official live directory is https://www.myjoyonline.com/live/. Individual radio listening pages are linked in the candidate records. The official corporate site is https://www.multimediaghana.com/.

Regulatory cross-checks:
- NCA authorised TV broadcasting stations: https://nca.org.gh/television/ (the page currently identifies its latest displayed list as Q2 2026).
- NCA FM broadcasting station register: https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf.

These are discovery candidates, not a claim that MEDIA GHANA has a licence or permission to rebroadcast their content. A broadcaster's official player page is not a direct HLS/MP3 URL.

## Review and promotion process

1. Editor opens **Station discovery** in the staff desk.
2. Check the official website/listening page and the NCA reference. Record the evidence in reviewer notes.
3. Obtain direct stream details from the broadcaster or its authorised streaming provider. Never extract or guess hidden stream URLs.
4. Confirm in writing whether the station authorises embedding, redistribution or rebroadcast in MEDIA GHANA. These are different permissions.
5. Set source verification to `verified`, rights status to `granted`, and directory status to `ready_to_promote` only when the evidence supports each choice.
6. **Add to station approvals** creates a record in `tv_channels` or `radio_stations` with `status='pending'` and `rights_confirmed=false`. It does not publish the station.
7. An editor must separately test the direct HTTPS stream in the station approval queue. Public visibility still requires the existing database policy: `status='published'` and `rights_confirmed=true`.

## Security

The candidate table has RLS enabled. Admins and editors may add and update records; only admins may delete. Staff read access is limited to admin/editor/producer roles. Public users have no access to the candidate directory. Existing TV and radio public-read and staff-management policies are unchanged.

The migration is in `supabase/migrations/202611300001_media_station_candidates.sql`. It was applied to the connected MEDIA GHANA Supabase project and eight candidate records were inserted with pending verification and unknown rights. Re-running the seed is safe because it uses `ON CONFLICT DO NOTHING`.

## Important operational limitation

The current Supabase project has no `media_profiles` records. The first administrator must be provisioned by the project owner before any staff member can sign in or perform the review workflow. See [station review operations](station-review-operations.md).
