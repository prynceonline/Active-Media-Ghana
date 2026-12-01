# Newsroom draft conversion

The secure Staff Desk now lets authorised editors/admins convert a story lead into a newsroom article draft.

## Rules
- Only leads marked `Ready for editor` show the conversion action.
- The draft copies the headline, short feed summary, publisher attribution and canonical source URL.
- It creates `news_articles.status = 'draft'`; it never publishes automatically.
- The action checks for an existing article with the same source URL before inserting, to reduce duplicate drafts.
- The editor must verify the source, write/complete the article, and use the existing editorial publication workflow.
- The original story lead and its review history remain unchanged.

## Deployment
- Staff desk: `/desk.html` on the existing ACTIVE MEDIA GHANA Wix Headless site.
- Source: `wix/desk.html`.
- GitHub commit: `70cb943d557f068ab3a57b74642f5db42aff82cf`.
- An exact pre-change snapshot is preserved at `docs/backups/staff-desk-before-draft-conversion-2026-12-01.html`.
