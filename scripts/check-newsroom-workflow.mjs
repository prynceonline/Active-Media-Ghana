import { readFile } from 'node:fs/promises';
const js = await readFile(new URL('../src/newsroom-desk.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../newsroom-desk.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/newsroom-desk.css', import.meta.url), 'utf8');
const migrations = await Promise.all([
  readFile(new URL('../supabase/migrations/20261201103142_newsroom_two_person_editorial_approval.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261201103217_newsroom_editor_ownership_and_review_gate.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261201103248_newsroom_read_policy_consolidation.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261201105107_newsroom_independent_editorial_approval.sql', import.meta.url), 'utf8')
]);
const checks = [
 ['Staff sign-in uses Supabase Auth', js.includes('signInWithPassword')],
 ['Staff desk checks the database profile role', js.includes("select('role,display_name')") && js.includes("['admin','editor']")],
 ['Editors submit stories to review', js.includes("action==='review'?'review'") && js.includes('SUBMIT FOR EDITORIAL REVIEW')],
 ['Only administrators see publish action', js.includes("role==='admin'&&a.status==='review'")],
 ['Client blocks editor publication', js.includes("action==='publish'&&role!=='admin'")],
 ['Story source must use HTTPS', js.includes("parsed.protocol!=='https:'")],
 ['Original editorial copy is required', js.includes('body.length<80')],
 ['Review queue counter is present', html.includes('review-count') && js.includes("review-count")],
 ['Newsroom desk has premium light styling', css.includes('color-scheme:light') && css.includes('--green:#245b3b')],
 ['Database trigger enforces admin-only publishing', migrations.slice(0,2).every(x=>x.includes('Only an administrator can publish'))],
 ['Database requires review before publish', migrations[1].includes("old.status <> 'review'")],
 ['Editors are restricted to their own drafts', migrations[1].includes('author_id = (select auth.uid())')],
 ['Audit events are recorded server-side', migrations[0].includes('news_article_audit') && migrations[0].toLowerCase().includes('security definer')],
 ['Read policies avoid duplicate authenticated SELECT rules', migrations[2].includes('news_authenticated_read') && migrations[2].includes('for select to anon')],
 ['Staff page is excluded from indexing', html.includes('noindex,nofollow')],
 ['Independent reviewer is required by database trigger', migrations[3].includes('new.author_id = auth.uid()') && migrations[3].includes('new.approved_by := auth.uid()')],
 ['Approval identity and timestamp are recorded', migrations[3].includes('approved_by uuid') && migrations[3].includes('approved_at timestamptz')],
 ['Published articles can be corrected without demotion', migrations[3].includes("old.status is distinct from 'published'") && migrations[3].includes('Published-story corrections remain administrator-only')],
 ['Admin edits preserve published status in the desk', js.includes("existing?.status==='published'&&role==='admin'?'published'") && js.includes('SAVE PUBLISHED CHANGES')]
];
let failed=false;
for(const [name,ok] of checks){process.stdout.write((ok?'PASS ':'FAIL ')+name+'\\n');if(!ok)failed=true;}
if(failed)process.exitCode=1;
