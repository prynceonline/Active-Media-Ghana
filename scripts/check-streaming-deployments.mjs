import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [compose, config, docs, caddy, owncastCompose] = await Promise.all([
  read('../deploy/srs/compose.yaml'),
  read('../deploy/srs/srs.conf'),
  read('../deploy/srs/README.md'),
  read('../deploy/owncast/Caddyfile'),
  read('../deploy/owncast/compose.yaml')
]);
const checks = [
  ['SRS is optional and does not start in the default Compose profile', compose.includes('profiles: ["fallback"]')],
  ['SRS uses the 6 major image tag', compose.includes('image: ossrs/srs:v6.0-r3')],
  ['RTMP defaults to loopback only', compose.includes('${SRS_RTMP_BIND:-127.0.0.1}:1936:1935/tcp')],
  ['SRS HLS origin is loopback-only', compose.includes('127.0.0.1:8081:8080/tcp')],
  ['SRS management API is loopback-only', compose.includes('127.0.0.1:1986:1985/tcp')],
  ['SRS config is mounted read-only', compose.includes('./srs.conf:/usr/local/srs/conf/media.conf:ro')],
  ['HLS output uses a persistent named volume', compose.includes('srs-hls:/usr/local/srs/objs/nginx/html')],
  ['SRS RTMP and HLS are enabled in config', config.includes('listen              1935;') && config.includes('enabled         on;') && config.includes('hls_fragment    5;')],
  ['SRS docs require IP allow-listing before external ingest', docs.includes('Network allow-listing is mandatory')],
  ['SRS docs prohibit public API exposure', docs.includes('Never expose the SRS HTTP API publicly')],
  ['SRS docs clearly state deployment is not live', docs.includes('Configuration committed only')],
  ['Owncast reverse proxy has security headers', caddy.includes('Strict-Transport-Security') && caddy.includes('X-Content-Type-Options') && caddy.includes('Referrer-Policy')],
  ['Owncast service remains preserved', owncastCompose.includes('owncast/owncast:0.3.0')]
];
let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\n`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
