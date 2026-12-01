import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/media-hub.js', import.meta.url), 'utf8');
const buildWorkflow = await readFile(new URL('../.github/workflows/build.yml', import.meta.url), 'utf8');
const deployWorkflow = await readFile(new URL('../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8');

const runtimeVariables = [
  'VITE_PEERTUBE_URL',
  'VITE_PEERTUBE_VIDEO_IDS',
  'VITE_AZURACAST_URL',
  'VITE_AZURACAST_STATION_IDS'
];
const checks = [
  ['AzuraCast endpoint uses the public Now Playing API', source.includes('/api/nowplaying')],
  ['AzuraCast station IDs are explicitly allow-listed', source.includes('allowed.has(String(station.id))')],
  ['AzuraCast URL is required to be HTTPS', source.includes("AzuraCast URL must use HTTPS.")],
  ['Station URLs are validated before playback', source.includes('url: safeURL(station.listen_url)')],
  ['AzuraCast integration does not send credentials', source.includes("credentials: 'omit'")],
  ['PeerTube catalogue is limited to local videos', source.includes('isLocal=true')],
  ['Supabase catalogue enforces published and rights-confirmed records', source.includes(".eq('status', 'published').eq('rights_confirmed', true)")],
  ['Live streams require rights confirmation', source.includes(".eq('status', 'live').eq('rights_confirmed', true)")],
  ['Live streams retain live status while requiring rights confirmation', source.includes('spec.liveOnly ? row.rights_confirmed === true : approved(row)')],
  ['PeerTube requires an explicit rights-approved video allow-list', source.includes('PEERTUBE_APPROVED_VIDEO_IDS.has(String(video.uuid))')],
  ['HLS playback is managed with Hls.js', source.includes('new Hls(')],
  ['Official broadcaster directory is visibly separate from the in-app catalogue', source.includes('renderOfficialDirectory()') && source.includes('BROADCASTER-OWNED DESTINATIONS')],
  ['Official broadcaster destinations appear before the player on the public page', source.indexOf('${renderOfficialDirectory()}') < source.indexOf('<div class="mh-player-layout">')],
  ['Official broadcaster links open in a new tab without becoming player URLs', source.includes('target="_blank" rel="noopener noreferrer"') && source.includes('OFFICIAL_BROADCASTER_LINKS')],
  ['Fourteen broadcaster destinations are curated', (source.match(/group: '(?:MULTIMEDIA GROUP|MEDIA GENERAL)'/g) || []).length === 14],
  ['HLS manifest readiness is not labelled as playback', source.includes("STREAM READY — WAITING FOR PLAYBACK")],
  ['Only the browser playing event sets the live-playing status', source.includes("media.addEventListener('playing', () => { stateEl.textContent = 'LIVE / PLAYING'; updateRemote(); })")],
  ['Metadata alone never marks a stream as playing', !source.includes("addEventListener('loadedmetadata', () => { stateEl.textContent = 'PLAYING';")],
  ...runtimeVariables.map(name => [`Build workflow passes ${name}`, buildWorkflow.includes(`${name}: \${{ vars.${name} }}`)]),
  ...runtimeVariables.map(name => [`Pages deployment passes ${name}`, deployWorkflow.includes(`${name}: \${{ vars.${name} }}`)])
];
let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\n`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
