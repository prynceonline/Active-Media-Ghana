# MEDIA ACTIVE GHANA — Architecture and Delivery Plan

## Product boundary

Build for Ghana first. The primary experience is for people and organisations in Ghana, with Ghanaian editorial priorities, regional coverage, local language support, GHS pricing and Africa/Accra time.

## Platform layers

1. Public experience: mobile-first home, discovery, search, category pages and media players.
2. Editorial and operations: newsroom, moderation, publishing approvals, station and programme management.
3. Media engines: radio automation, live video ingest, video library and on-demand playback.
4. Platform services: authentication, roles, database, media metadata, storage and audit trail.
5. Business services: advertising inventory, campaign management and analytics.

## Proposed open-source components

- AzuraCast: radio automation, playlists, scheduling and station management.
- Owncast: standalone live video channel and chat.
- PeerTube: video hosting, channels and on-demand catalogue.
- MediaMTX: evaluate as streaming ingest and protocol routing infrastructure.
- Vite: frontend build tooling.
- PostgreSQL/Supabase: application data foundation; Supabase hosted project is already provisioned.

These are candidate components, not yet deployed production services. Confirm current stable releases, security advisories, resource needs, licence obligations and compatibility before installation.

## Ghana-first requirements

- GHS currency formatting and Africa/Accra timezone.
- Region and district-aware editorial categorisation.
- Language-ready content metadata, initially English with planned support for Twi, Ga, Ewe, Fante, Dagbani and other Ghanaian languages.
- Low-bandwidth mode, adaptive playback, compressed images and accessible controls.
- Ghanaian news categories: national, regional, politics, business, economy, education, health, agriculture, technology, sports, culture and community.
- Rights and provenance fields for all imported streams, videos, images and articles.
- Clear separation between licensed terrestrial broadcasting and internet publishing/streaming. Review NCA and National Media Commission requirements before operating regulated broadcasting services.

## Delivery gates

### Gate 1 — Foundation
Repository, responsive Ghana-first application shell, environment template, CI build check and Supabase database foundation. Verify build before moving on.

### Gate 2 — Newsroom
Authentication, staff roles, article drafts, editorial review, publishing, corrections, image rights and public news pages. No fabricated or unverified stories.

### Gate 3 — Radio
Deploy and test one AzuraCast station, web player, schedules, playlists, metadata and monitoring. Use only streams and audio the platform has permission to distribute.

### Gate 4 — TV and live video
Test Owncast and MediaMTX with an authorised test stream; implement channel cards, player, stream health and fallback behaviour.

### Gate 5 — Video and cinema
Deploy PeerTube or another validated open-source video library; add rights-managed catalogue, search, categories and adaptive playback.

### Gate 6 — Studio, social and advertising
Add production workflows, connected social publishing, campaign management and reporting.

### Gate 7 — Security and production readiness
Verify access controls, backups, recovery, monitoring, load behaviour, privacy, moderation and compliance. Do not mark a service live until independently tested.

## Current status

The GitHub repository contains the initial Vite application shell and a Supabase project has been provisioned with a core schema. The media engines have not yet been deployed. The app has not yet been integrated with Supabase or deployed as a production application.
