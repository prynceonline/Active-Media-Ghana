# Ghana broadcaster discovery and verification

## What this module does

The staff desk's **Station discovery** area maintains a private directory of broadcaster candidates and source evidence. It is separate from the public TV/radio catalogue.

The directory records:
- media type, station name, broadcaster group, frequency and region;
- official website and official listening / viewing page when confirmed;
- the NCA regulatory reference;
- a direct HTTPS stream URL only when a reviewer has obtained and checked one;
- verification status, permission status, reviewer notes and promotion history.

## Current candidate coverage

The private directory currently contains **40 candidates**:

- **Greater Accra Region:** Joy FM, Adom FM, Hitz FM and Asempa FM.
- **Ashanti Region:** Garden City Radio, Spirit FM, OTEC FM, ASHH FM, New Mercury FM, Sunsum FM, Shaft FM, Angel FM, Kessben FM, AP Radio, Oyerepa FM, Pure FM, Hello FM and Akoma FM.
- **Ashanti Region (Kumasi):** Luv FM and Nhyira FM.
- **Bono Region:** Voice FM, Sky FM, Chris FM, Royal FM, Fire FM, Radio Bar, Cheers FM, Gift FM, Metro FM and Suncity Radio.
- **Bono East Region:** Adars FM, Asta FM, Rock FM, Radio Bar Relay, Jerryson FM, Adepa FM, Fire Radio and Classic FM.
- **Television:** Joy News and Adom TV.

The first eight candidates came from The Multimedia Group's official live directory: https://www.myjoyonline.com/live/. Individual radio listening pages are linked in those candidate records. The group's corporate brands page is https://www.multimediaghana.com/our_brands.php.

The Ashanti, Bono and Bono East cohorts were seeded from the NCA's **Q4 2025 List of Authorised FM Broadcasting Stations in Good Standing**: https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf. The register identifies assigned frequencies, locations and regulator-reported on-air status as at the report date. This is a regulatory discovery source, not proof of a current web stream or permission to rebroadcast. The NCA's live authorised-radio page now advertises a Q2 2026 register; editors must cross-check candidates against the latest downloadable register before marking them verified: https://nca.org.gh/authorised-radio/.

Regulatory cross-checks:
- NCA authorised TV broadcasting stations: https://nca.org.gh/television/.
- NCA FM broadcasting station register (Q4 2025): https://nca.org.gh/wp-content/uploads/2026/04/Q4-2025-FM-DATA.pdf.

## Verification and promotion process

1. Editor opens **Station discovery** in the staff desk.
2. Check the broadcaster's own website/listening page and the NCA reference. Record the evidence and date in reviewer notes.
3. Obtain direct stream details from the broadcaster or its authorised streaming provider. Never extract or guess hidden stream URLs.
4. Confirm in writing whether the broadcaster authorises embedding, redistribution or rebroadcast in MEDIA GHANA. These are different permissions.
5. Set source verification to `verified`, rights status to `granted`, and directory status to `ready_to_promote` only when the evidence supports each choice.
6. **Add to station approvals** creates a record in `tv_channels` or `radio_stations` with `status='pending'` and `rights_confirmed=false`. It does not publish the station.
7. An editor must separately test the direct HTTPS stream in the station approval queue. Public visibility still requires the existing database policy: `status='published'` and `rights_confirmed=true`.

## Security and current state

The candidate table has RLS enabled. Admins and editors may add and update records; only admins may delete. Staff read access is limited to admin/editor/producer roles. Public users have no access to the candidate directory. Existing TV and radio public-read and staff-management policies are unchanged.

Migrations:
- `supabase/migrations/202611300001_media_station_candidates.sql` creates the private directory and seeds the first eight candidates.
- `supabase/migrations/202611300002_seed_ashanti_region_broadcaster_candidates.sql` adds the 14 Ashanti Region candidates.
- `supabase/migrations/202611300003_seed_bono_bono_east_broadcaster_candidates.sql` adds 10 Bono and 8 Bono East candidates.
- `supabase/migrations/202611300004_normalize_initial_candidate_regions.sql` standardizes the six initial locality labels into Greater Accra Region and Ashanti Region without changing station identities or review states. All seed operations use `ON CONFLICT DO NOTHING`.

A live database check confirmed 40 candidate records (38 radio candidates across Greater Accra, Ashanti, Bono and Bono East, plus two nationwide TV candidates). The initial Accra and Kumasi locality labels have been normalized to Greater Accra Region and Ashanti Region. All 40 remain pending verification, all have rights status `unknown`, and none has a direct stream URL. No candidate has been promoted to the public catalogue by this discovery expansion.

## Important operational limitation

The current Supabase project has no `media_profiles` records. The first administrator must be provisioned by the project owner before any staff member can sign in or perform the review workflow. See [station review operations](station-review-operations.md).
