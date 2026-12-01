# MEDIA ACTIVE GHANA — Newsroom deployment note
Date: 2026-12-01

## Change deployed
Updated the Supabase Edge Function CORS allow-lists for:
- `media-news-ingest` — deployed version 3
- `media-news-source-check` — deployed version 3

Both functions now accept the existing Wix Headless site origin and the GitHub Pages origin `https://prynceonline.github.io`. JWT verification remains enabled. Existing staff-role checks, scheduler-secret checks, source verification rules, and editorial safeguards were preserved.

## Verified database state
- `news_articles` currently has zero published rows.
- Public SELECT policy allows anonymous/authenticated reads only where `status = 'published'`.
- Staff INSERT/UPDATE/DELETE policies remain restricted to users with admin/editor roles.
- RSS ingestion currently has one active source: Supabase official GitHub releases. That is not a Ghanaian newsroom source.
- MyJoyOnline and 3News feed candidates are already recorded as pending; technical verification and permission review remain outstanding.

## Important
This deployment fixes browser-origin compatibility for newsroom staff functions. It does not create headlines, approve sources, publish articles, or grant republication rights. No article was fabricated or automatically published.

## Next work
1. Verify pending Ghanaian publisher feeds through the authenticated source-verification workflow.
2. Add only technically verified and editorially approved feeds to the active source registry.
3. Improve the staff desk to review leads and create original, attributed newsroom articles.
4. Confirm a real approved article appears on the public homepage.
