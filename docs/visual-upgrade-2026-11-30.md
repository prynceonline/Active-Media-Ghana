# ACTIVE MEDIA GHANA — Visual Platform Upgrade (2026-11-30)

## Deployment
- Wix site: ACTIVE MEDIA GHANA
- Site ID: b33a2f87-3cf3-47cb-81ba-09ee257af8fd
- Live URL: https://headless-dxufikficgw-prynceonline-140c.wix-site-host.com/
- Deployment mode: additive static upload; existing files not included in the release were retained.
- Source archive: `/Builds/active-media-ghana-upgrade.zip` in the connected ChatGPT project file library.

## Published pages
- `index.html` — redesigned editorial homepage
- `news.html` — PRYNCE NEWS
- `tv.html` — PRYNCE TV
- `radio.html` — PRYNCE RADIO
- `studio.html` — PRYNCE STUDIO
- `cinema.html` — PRYNCE CINEMA
- `social.html` — MEDIA SOCIAL
- `advertising.html` — MEDIA ADVERTISING
- `analytics.html` — MEDIA ANALYTICS
- `admin.html` — MEDIA ADMIN

## Design system
- Original vector artwork created for the Ghana broadcast studio and each media division.
- Shared forest-green, charcoal, warm-gold and ivory identity.
- Responsive desktop, tablet and mobile layouts.
- Consistent navigation, cards, typography, page headers and footer.
- Dedicated division-page templates and SEO page titles.

## Smoke tests
- Public homepage fetched successfully after deployment.
- All nine division pages fetched successfully and returned the expected page title and section content.
- The Wix upload reported 93 files on the site after deployment, retaining 68 files not sent in this release.

## Operational limits — not to be represented as complete
- The visual templates do not by themselves activate live radio or television streams.
- Public media playback requires verified URLs, working stream endpoints, CORS compatibility and documented rights approval.
- The existing Supabase-backed newsroom and staff desk remain separate; the newly designed pages do not yet read all business content dynamically from Wix or Supabase.
- Studio production, social account publishing, advertising transactions, full analytics and admin account management still require their respective service integrations and role-protected workflows.
- The current staff desk link points to the pre-existing `/desk.html` file, which was retained by the additive upload.

## Preservation
The existing repository files and backend modules were not deleted or replaced. This release adds the published design record; the deployment archive is retained separately in the project file library.
