# ACTIVE MEDIA GHANA.COM

**A Ghana-first digital media platform.**

ACTIVE MEDIA GHANA.COM is being built to serve Ghanaian audiences, journalists, radio stations, television broadcasters, filmmakers, creators, advertisers and media organisations.

The platform brings together:

- **Newsroom:** Ghanaian news, editorial workflows, reporting and publishing.
- **TV and Live:** Ghana-focused programmes, lawful live streams and video channels.
- **Radio and Audio:** Internet radio, station management, podcasts and audio programmes.
- **Cinema:** Ghanaian films, series, documentaries and on-demand entertainment.
- **Studio:** Production planning, creative projects and media asset management.
- **Social Publishing:** Content planning and distribution to connected social platforms.
- **Advertising:** Campaigns, sponsorships and business promotions.
- **Analytics:** Audience engagement and content performance.
- **Administration:** Accounts, roles, moderation and platform operations.

## Ghana-first product principles

- Ghana is the first market and primary audience.
- Use Ghana cedi (GHS), Africa/Accra time and Ghana-focused content categories.
- Design for mobile-first use, modest data consumption and reliable playback.
- Support Ghanaian languages and regional coverage as the product develops.
- Publish only verified content and use rights-cleared media.
- Preserve open-source code and deployment instructions in this repository.
- Build and test each module before describing it as live.

## Technology direction

The application foundation uses Vite and Supabase. Candidate open-source media services include AzuraCast for radio, PeerTube for video libraries and Owncast for live video. Each service must be reviewed, tested and integrated deliberately before production use.

## Ghanaian broadcasting compliance

Internet publishing and streaming are not a substitute for any authorisation required to operate terrestrial radio or television broadcasting services in Ghana. The project will review applicable NCA and National Media Commission requirements before launching regulated broadcasting operations.

## Development status

The repository currently contains the application shell and initial project foundation. The media engines, live content, authentication integration and production deployment are separate implementation stages and must be tested before being marked operational.


## Infrastructure, supply-chain and database performance upgrades

- GitHub CodeQL JavaScript/TypeScript scanning runs on pushes, pull requests and a weekly schedule. It uses the supported CodeQL Action v4 and grants code-scanning write permission only to the analysis job.
- GitHub Actions build and Pages deployment pipelines run the infrastructure safeguards test and `npm audit --audit-level=high` before packaging the site.
- Dependabot is configured for weekly npm and GitHub Actions dependency updates.
- The Supabase migration `20261201104545_media_performance_fk_indexes_20261201.sql` adds five non-destructive indexes to foreign-key columns used by the programme schedule, station verification and stream-test history.
- The five indexes were confirmed in `pg_indexes`; the Supabase performance advisor no longer reports unindexed foreign keys for these tables.
- The newsroom's independent `news_articles.approved_by` foreign key also has a dedicated non-destructive index (`20261201113000_news_articles_approved_by_index.sql`), verified in `pg_indexes`; the infrastructure checker validates this migration. The security advisor currently reports no security warnings. One informational security lint notes that `media_news_ingest_lock` has RLS enabled with no policies; this is intentional for the private ingestion lock table. The performance advisor also lists unused indexes; they are being retained until real production query telemetry justifies any removal.
- Existing catalogue and editorial rights gates remain intact. These infrastructure upgrades do not create staff accounts, grant rebroadcast rights, or provision a live streaming host.

The repository does not currently contain a committed npm lockfile. CI still resolves dependency ranges during installation; a committed lockfile should be added after generating and validating it in a real npm environment so future builds can use `npm ci` reproducibly.

## Live launch-readiness monitoring

The read-only [Control Room](./control-room.html) now distinguishes database availability from minimum launch readiness. Its server-side health endpoint separately counts published newsroom articles and only TV, radio and cinema records whose status is `published` and whose `rights_confirmed` flag is true. It reports the missing launch prerequisites without exposing station URLs, credentials or private records.

**Live Supabase snapshot (1 December 2026):** the project database is active and reachable; the news network has 4 registered sources, 110 collected leads and 84 ingestion-run records. There are currently 0 Auth users, 0 staff profiles, 0 published articles and 0 rights-confirmed published TV, radio or cinema records. The 50 broadcaster candidates are still a discovery/review queue, not public stations. The first administrator must be bootstrapped using the guarded owner procedure in [STAFF-ACCESS-BOOTSTRAP.md](docs/STAFF-ACCESS-BOOTSTRAP.md).

The health endpoint's HTTP/service status describes backend reachability. Its separate launch-readiness result describes staffing and approved-content prerequisites; neither result certifies that an external stream plays for every viewer or that a regulated broadcast licence has been obtained.

**ACTIVE MEDIA GHANA.COM — Ghana's Media. One Connected Platform.**

## Implemented backend modules

### Global News Intelligence Network

The connected Supabase project now includes a secure RSS/Atom intake service:

- Shared source registry, story lead queue and ingestion-run ledger.
- RLS policies tied to MEDIA staff roles.
- Scheduled RSS collection every 15 minutes using `pg_cron` and `pg_net`.
- Supabase Edge Function `media-news-ingest` with server-side service credentials, scheduler-secret validation, feed size limits, ETag support and duplicate detection.
- Editor-controlled review states; collected leads are never auto-published.
- Operational deployment notes: [Global News Intelligence](docs/GLOBAL-NEWS-INTELLIGENCE.md).

The initial smoke test collected 10 entries from the official Supabase GitHub Releases Atom feed. A repeat run saw the same 10 entries and inserted 0 new records, verifying duplicate protection. Publisher feeds should only be enabled after checking attribution, licensing and reuse terms.

The Wix-hosted staff desk now includes the shared News Intelligence workspace. Existing TV, radio, cinema, studio, social, advertising and newsroom modules remain separate and preserved.


### Source discovery and verification governance

The News Intelligence workspace now includes a private source-candidate registry and a JWT-protected `media-news-source-check` Edge Function. Candidates must pass a live HTTPS feed/XML check, undergo separate reuse-rights review and receive editorial approval before an editor can promote them into the active 15-minute collection network. Technical feed verification is not a guarantee of publisher identity, accuracy or legal reuse rights. The candidate migration and verifier source are versioned in this repository.


The private source review queue currently contains three institutional Africa candidates (UN News Africa and two WHO Africa feeds). They remain pending technical checks and reuse-rights/editorial review; none has been activated automatically.


### Ghana-first coverage intelligence

The News Intelligence Staff Desk now includes a Ghana 16-region coverage dashboard, alongside topic, source-region and editorial coverage metrics. It reads the RLS-protected `media_news_coverage_metrics` security-invoker view; no story region is guessed from text. Current collected items are tagged Global / Other, so Ghana regional counts remain zero until verified sources and editorial metadata provide explicit regional classifications.

The current Staff Desk source snapshot is versioned at `wix/desk.html`; it is not a full export of all Wix site files.


A follow-up grant-hardening migration removes all anonymous/public privileges from the source-candidate table and grants only the minimum authenticated CRUD operations, with the existing four RLS policies enforcing staff roles.


Editors/admins can now classify individual story leads by one of Ghana's 16 regions, wider geography or topic from the Staff Desk. These changes update existing metadata only and do not publish stories or bypass editorial approval.


### Owncast live-streaming deployment package

A source-controlled Docker Compose deployment package is available at [deploy/owncast](deploy/owncast/README.md). It runs Owncast 0.3.0 behind Caddy HTTPS, keeps the web/admin interface on the private Docker network, publishes RTMP ingest on TCP 1935, and persists Owncast data. Production deployment still requires a persistent Linux/Docker server, a configured DNS hostname and firewall access; the package is not marked live until the documented verification checklist passes.


### PeerTube video library deployment package

A separate official-stack-based PeerTube v8.3.2 deployment package is available at [deploy/peertube](deploy/peertube/README.md). It includes PostgreSQL, Redis, the official webserver/Certbot flow, persistent media storage, environment template, operations notes, health check and GitHub Compose validation. It requires a dedicated host/IP because the default stack binds ports 80 and 443; it must not be started on the same public IP as the existing Owncast proxy. Source configuration is committed only; production deployment and runtime verification remain pending.


### Ghana broadcaster discovery and station approvals

The staff desk includes a private broadcaster discovery directory backed by `media_station_candidates`. It tracks official broadcaster pages, NCA references, direct stream evidence, permission status and review history. The live database currently contains 50 candidates across Ghana: 14 Ashanti Region radio stations, 10 Bono Region radio stations, eight Bono East Region radio stations, nine Ghana TV entries, six Greater Accra Region radio candidates, two additional Ashanti candidates under review and one Western Region candidate under review. Twelve candidates have passed a technical verification state, but **all 50 still have unknown rights and none is approved for public playback**. The regional radio candidates are sourced from the NCA Q4 2025 authorised FM register; the NCA now advertises a Q2 2026 register that staff must use for current verification. No direct stream URL or rebroadcast permission is assumed.

Editors may promote a verified candidate with granted rights into the existing TV/radio approval queue. Promotion creates a pending record with `rights_confirmed = false`; it does not make the station public. Public visibility still requires the existing RLS conditions. See [broadcaster discovery and verification](docs/broadcaster-discovery.md), [initial directory migration](supabase/migrations/202611300001_media_station_candidates.sql) and [Ashanti cohort migration](supabase/migrations/202611300002_seed_ashanti_region_broadcaster_candidates.sql) and [Bono/Bono East cohort migration](supabase/migrations/202611300003_seed_bono_bono_east_broadcaster_candidates.sql).

### Unified media player and content hub

The public application now includes a single responsive player and catalogue module at `src/media-hub.js`:

- HLS playback powered by the open-source HLS.js library, with native browser playback fallback where supported.
- Radio/audio playback through the browser media element.
- Optional PeerTube video discovery and embed playback using the public PeerTube REST API.
- TV, radio and cinema catalogues read from the existing Supabase tables; only records with an approved/public status **and** `rights_confirmed = true` are displayed.
- Search and category filters; playback errors are surfaced instead of pretending a stream is live.

Set `VITE_PEERTUBE_URL` to the deployed PeerTube instance URL and `VITE_PEERTUBE_VIDEO_IDS` to a comma-separated allow-list of video UUIDs that have been reviewed and rights-approved. The video library remains disabled when the allow-list is empty; local uploads alone are not treated as proof of publication rights. The PeerTube service must permit the site's origin to access its API and thumbnails. HLS sources must be reachable over HTTPS and permit cross-origin segment requests. The player is implemented, but no catalogue items or broadcast streams are invented: real playback requires approved database records and working source URLs.

The browser build and deployment workflows compile this module. Successful compilation does not by itself prove that external broadcasters, PeerTube, Supabase public-read policies or live playback are operational.


### Secure first administrator bootstrap

The first-time staff access procedure is documented at [docs/STAFF-ACCESS-BOOTSTRAP.md](docs/STAFF-ACCESS-BOOTSTRAP.md). The current Supabase project has no Auth users or staff profiles, so an owner must invite the real administrator account and perform the one-time guarded role bootstrap before the protected Staff Desk can be used. RLS and role checks must remain enabled; do not expose service credentials or create public staff access.


## Independent newsroom approval

The newsroom database now records `approved_by` and `approved_at` for published stories. An article must be submitted to review before publication, and the approving administrator must be a different user from the recorded author. Database triggers enforce this even if a client bypasses the staff desk. Administrator corrections to already-published stories retain their published status and original approval record; editors cannot publish, archive, or edit published articles. The newsroom validation script checks these safeguards. A real authorised editor/admin session is still required for end-to-end user acceptance testing.


### Isolated SRS streaming fallback

An optional SRS 6 RTMP-to-HLS fallback package is available at [deploy/srs](deploy/srs/README.md). It is isolated from Owncast, uses a Compose profile so it does not start by default, binds RTMP/HLS/API to loopback by default, and persists HLS output in a named volume. External RTMP publishing requires an explicit source-IP firewall allow-list before changing the bind address. The SRS HTTP API must never be exposed publicly. Static streaming-deployment security checks run in both GitHub build and Pages workflows. The package is source configuration only; no persistent Docker host is currently available, so SRS is not running or publicly playable.

Owncast's Caddy proxy now adds HSTS, MIME-sniffing protection, a strict referrer policy and a restrictive permissions policy while retaining the existing Owncast service and route.
