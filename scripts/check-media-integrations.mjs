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
  ['AzuraCast endpoint uses the public Now Playing API', /\\/api\\/nowplaying/.test(source)],
  ['AzuraCast station IDs are explicitly allow-listed', /allowed\\.has\\(String\\(station\\.id\\)\\)/.test(source)],
  ['AzuraCast URL is required to be HTTPS', /base\\)\\s*return \\{ records: \\[\\], configured: true, error: 'AzuraCast URL must use HTTPS\\.'\\/s.test(source)],
  ['Station URLs are validated before playback', /url: safeURL\\(station\\.listen_url\\)/.test(source)],
  ['AzuraCast integration does not send credentials', /credentials:\\s*'omit'/.test(source)],
  ['PeerTube catalogue is limited to local videos', /isLocal=true/.test(source)],
  ['Supabase catalogue enforces published and rights-confirmed records', /eq\\('status', 'published'\\)\\.eq\\('rights_confirmed', true\\)/.test(source)],
  ['Live streams require rights confirmation', /eq\\('status', 'live'\\)\\.eq\\('rights_confirmed', true\\)/.test(source)],
  ['Live streams retain live status while requiring rights confirmation', /spec\\.liveOnly \\? row\\.rights_confirmed === true : approved\\(row\\)/.test(source)],
  ['PeerTube requires an explicit rights-approved video allow-list', /PEERTUBE_APPROVED_VIDEO_IDS\\.has\\(String\\(video\\.uuid\\)\\)/.test(source)],
  ['HLS playback is managed with Hls.js', /new Hls\\(/.test(source)],
  ...runtimeVariables.map(name => [`Build workflow passes ${name}`, buildWorkflow.includes(`${name}: \${{ vars.${name} }}`)]),
  ...runtimeVariables.map(name => [`Pages deployment passes ${name}`, deployWorkflow.includes(`${name}: \${{ vars.${name} }}`)])
];
let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\\n`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
