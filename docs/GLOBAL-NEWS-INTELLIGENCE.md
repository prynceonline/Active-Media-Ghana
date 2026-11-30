# Global News Intelligence Network

The MEDIA Supabase project powers a server-side RSS/Atom intake service that feeds the authenticated Staff Media Desk. The public Wix intelligence page remains a separate browser-local planning tool.

## Components

- `public.media_news_sources`: editor-managed publisher and feed registry.
- `public.media_news_items`: shared, source-attributed story leads; not publication-ready articles.
- `public.media_news_ingestion_runs`: run history and error counters.
- `public.media_news_ingest_lock`: prevents overlapping collection runs.
- `media-news-ingest` Edge Function: fetches HTTPS feeds, handles ETag/Last-Modified, limits each response to 1.5 MB and 20 entries, extracts RSS/Atom metadata, normalises canonical links and hashes titles/summaries.
- `pg_cron` + `pg_net`: invokes the collector every 15 minutes.
- Supabase Vault: stores the scheduler URL, public invocation JWT and a separate random scheduler secret.

## Security and editorial controls

- RLS is enabled on every new public table.
- Editors/admins manage source records, run collection and update review status.
- Producers can read the newsroom queue but cannot add feeds or change editorial decisions.
- Anonymous users cannot read source records, ingestion logs or unpublished leads.
- The Edge Function validates the scheduler secret or an authenticated staff user's actual `media_profiles.role`.
- The service-role key is read only from the Edge Function's server environment; it is never shipped to the browser.
- Feed URLs must use HTTPS, redirect responses are rejected, and local/private IP literals are blocked.
- Ingestion stores headlines, summaries, author/date metadata and original links. It does not copy full articles, images or video.
- Nothing is automatically verified, approved or published. The existing newsroom approval process remains authoritative.

## Configure Vault secrets

Create the following secrets in Supabase Vault. Do not commit real values to Git:

1. `media_news_project_url` — the MEDIA Supabase project URL.
2. `media_news_anon_key` — the project's legacy anon JWT used only for the scheduled function request's gateway JWT check.
3. `media_news_ingest_secret` — a unique random secret. For example, generate it inside SQL with `encode(extensions.gen_random_bytes(32), 'hex')` and pass the result to `vault.create_secret(..., 'media_news_ingest_secret', ...)`.

The Edge Function requires the standard server environment values `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.

## Deploy and schedule

Deploy `supabase/functions/media-news-ingest/index.ts` as an Edge Function named `media-news-ingest` with JWT verification enabled. Then run `supabase/setup/media-news-cron.sql` after the Vault secrets exist.

The cron schedule is every 15 minutes. The protected Staff Media Desk also provides a manual run button for authorised editors/admins.

## Add a source

Sign in at the protected Staff Media Desk, open **News Intelligence**, and add the publisher's official website and exact HTTPS RSS/Atom feed URL. Verify the publisher's reuse, attribution and commercial terms first. Keep feeds inactive or do not add them where permission is required but not yet obtained.

The initial production smoke-test source is the official Supabase GitHub Releases Atom feed. It returned 10 entries on the first run; the repeat run returned 10 seen and 0 new inserts, confirming GUID-based deduplication. It is a technology-release source, not a substitute for licensed Ghanaian publisher feeds.

## Operations

- Review source errors and last-fetch timestamps in the Staff Media Desk.
- Disable a source instead of deleting its history when a feed is retired.
- Review duplicate flags and all factual claims before editorial use.
- Check `cron.job` and `cron.job_run_details` for schedule state and run history.
- `net._http_response` is short-lived diagnostic data; the durable run ledger is `media_news_ingestion_runs`.


## Source discovery, verification and rights governance

The private `public.media_news_source_candidates` table is a staging registry. A candidate is not a live ingestion source and is not collected by the scheduled RSS job.

- Editors/admins can add and manage candidates; producers can read the queue; anonymous users cannot access it.
- `media-news-source-check` is a JWT-protected Edge Function that requires a real admin/editor profile, validates external HTTPS URLs, rejects redirects, caps feed responses at 1.5 MB, rejects XML document declarations and checks for RSS/Atom/RDF structure.
- The verifier records technical feed status, check time, detected entry count and notes. A successful technical check does **not** certify publisher identity, accuracy, legal rights or permission to republish.
- A candidate must be technically verified, have a recorded reuse review (`link_only_reviewed` for reviewed headline/excerpt/link use, or `permission_confirmed`), and receive editorial approval before it can be promoted into `media_news_sources`.
- Promotion is a deliberate editor action. The scheduled collector only reads the active source registry, never the candidate queue.
- No Ghanaian publisher feed is automatically preloaded. Confirm each publisher's terms and obtain any required permission/licence before activation.


## Initial regional source candidates

Three official institutional feed candidates have been placed in the private review queue:

- UN News — Africa: `https://news.un.org/feed/subscribe/en/news/region/africa/feed/rss.xml`
- WHO Africa — Press Releases: `https://www.afro.who.int/rss/featured-news.xml`
- WHO Africa — Emergencies: `https://www.afro.who.int/rss/emergencies.xml`

These are candidates only, not active sources. The UN lists its regional feeds on its official RSS page. WHO Africa lists its feeds and states that RSS use is subject to its copyright notice. Each feed must pass the Staff Desk technical check and separate reuse-rights and editorial review before promotion. Ghanaian publisher onboarding remains a priority; no unofficial or unverified Ghana feed has been enabled.


## Ghana-first coverage intelligence dashboard

A staff-only dashboard is available in the News Intelligence tab. It reads the security-invoker view `public.media_news_coverage_metrics`, which groups recorded stories across Ghana's 16 administrative regions, other/unclassified regions, topics and editorial states, plus active source regions and source-candidate governance states.

The view runs with `security_invoker = true`, grants SELECT only to `authenticated`, and relies on existing RLS policies on underlying newsroom tables. Anonymous SELECT is revoked. The dashboard deliberately does not infer a story's region from its headline or summary.

Initial measured state at deployment: 10 collected leads are tagged `Global` and topic `Other`; no lead is explicitly tagged to a Ghana region. The 16 regional rows therefore correctly show zero. This is a metadata and source-network coverage gap, not evidence that no Ghana regional news exists.

The Wix Staff Desk file snapshot is versioned at `wix/desk.html`. This is a snapshot of that page only, not a complete backup of every deployed Wix site file.


### Source-candidate Data API grants

A follow-up hardening migration explicitly revokes all table privileges from PUBLIC, anon and authenticated, then grants only SELECT, INSERT, UPDATE and DELETE to authenticated staff. The four RLS policies continue to enforce the admin/editor/producer distinctions; anonymous access is not granted. See `supabase/migrations/20261130155600_lock_down_source_candidate_api_grants.sql`.


## Editor-controlled regional and topic classification

The News Intelligence story cards now provide authenticated editors/admins with direct region and topic selectors, in addition to the existing editorial review-status control. Region choices include Ghana's 16 regions plus West Africa, Africa, Global and Unclassified. Topic choices cover politics, governance, business, economy, education, health, courts/crime, sports, entertainment, technology, environment, agriculture, transport, culture, humanitarian and other.

Changes write only to the existing `media_news_items.region` and `topic` fields. Producers remain read-only. Classification does not publish a story or change its review status. The coverage dashboard recalculates from the recorded metadata on refresh.
