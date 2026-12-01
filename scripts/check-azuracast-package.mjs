import { readFile } from 'node:fs/promises';

const root = new URL('../deploy/azuracast/', import.meta.url);
const [installer, readme] = await Promise.all([
  readFile(new URL('install.sh', root), 'utf8'),
  readFile(new URL('README.md', root), 'utf8')
]);

const checks = [
  ['installer downloads the official AzuraCast utility', installer.includes('raw.githubusercontent.com/AzuraCast/AzuraCast/main/docker.sh')],
  ['installer supports x86_64 and ARM64 only', installer.includes('x86_64|aarch64|arm64')],
  ['installer checks minimum memory', installer.includes('2097152')],
  ['installer checks minimum free disk', installer.includes('20971520')],
  ['installer refuses to overwrite existing installation files', installer.includes('An AzuraCast installation already exists')],
  ['installer syntax-checks official script before running', installer.includes('bash -n docker.sh')],
  ['installer invokes official install command', installer.includes('./docker.sh install')],
  ['documentation warns about Owncast/PeerTube port collisions', readme.includes('Do not install all three default stacks on the same server/IP as-is')],
  ['documentation distinguishes free software from paid infrastructure', readme.includes('The machine, electricity, public IP, domain, storage and internet upload bandwidth are not necessarily free.')],
  ['documentation does not claim the service is already deployed', readme.includes('AzuraCast is not installed or running yet')],
  ['player integration requires explicit station allow-list', readme.includes('VITE_AZURACAST_STATION_IDS')],
];
let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\n`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
