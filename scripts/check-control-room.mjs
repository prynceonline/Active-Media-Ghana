import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile(new URL('../public/control-room.html', import.meta.url), 'utf8');
const health = await readFile(new URL('../supabase/functions/media-platform-health/index.ts', import.meta.url), 'utf8');
const checks = [
  ['Control room has a live health endpoint', html.includes('media-platform-health')],
  ['Control room is explicitly read-only', html.includes('deliberately read-only') && html.includes('No admin credentials or mutation endpoints')],
  ['No privileged Supabase key is embedded', !html.includes('SUPABASE_SERVICE_ROLE_KEY') && !html.includes('service_role')],
  ['AzuraCast status is shown without exposing station URLs', html.includes('radio_engine') && !html.includes('listen_url')],
  ['News and media approval safeguards are visible', html.includes('Published + editorial approval') && html.includes('Published + rights confirmed')],
  ['Health data is refreshed automatically', html.includes('setInterval(load,60000)')],
  ['Launch readiness is shown separately from backend health', html.includes('id="launch-readiness"') && html.includes('data.launch_readiness')],
  ['Launch blockers are rendered safely as escaped text', html.includes('blockerItems.map(item=>\'<li>\'+esc(item)')],
  ['Control room distinguishes published news from unreviewed leads', html.includes('published_articles')],
  ['Health endpoint counts published news separately', health.includes('status: "eq.published"') && health.includes('"published_articles"')],
  ['Health endpoint filters media to published and rights-confirmed records', health.includes('rights_confirmed: "eq.true"') && health.includes('"approved_tv_channels"') && health.includes('"approved_radio_stations"') && health.includes('"approved_cinema_titles"')],
  ['Health endpoint reports launch blockers separately from database health', health.includes('launch_readiness:') && health.includes('status: launchReady ? "ready" : "not_ready"') && health.includes('const healthy = checks.every')],
  ['Control room counts only rights-confirmed published catalogues', html.includes('approved_tv_channels') && html.includes('approved_radio_stations') && html.includes('approved_cinema_titles')],
  ['Mobile layout is included', html.includes('@media(max-width:820px)')],
  ['Public page is excluded from search indexing', html.includes('noindex,nofollow')],
  ['No write or mutation API is called', !/\.from\([^)]*\)\.(insert|update|upsert|delete)\s*\(/.test(html)]
];
const script = html.split('<script>')[1]?.split('</script>')[0];
if (script) {
  try { new vm.Script(script); checks.push(['Inline control-room JavaScript parses', true]); }
  catch (error) { checks.push(['Inline control-room JavaScript parses', false]); process.stderr.write(error.message + '\n'); }
} else checks.push(['Inline control-room JavaScript exists', false]);
let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\n`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
