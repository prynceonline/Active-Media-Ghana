const endpoint = process.env.MEDIA_HEALTH_URL || 'https://mftbsztcfxydadcyedup.supabase.co/functions/v1/media-platform-health';
const response = await fetch(endpoint, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
const type = response.headers.get('content-type') || '';
let payload;
try { payload = await response.json(); } catch { payload = null; }

const checks = [
  ['HTTP 200', response.status === 200],
  ['JSON response', /application\/json/i.test(type) && !!payload],
  ['service identity', payload?.service === 'MEDIA ACTIVE GHANA'],
  ['database reachable', payload?.database === 'reachable'],
  ['overall service healthy', payload?.status === 'healthy'],
  ['all expected modules checked', Array.isArray(payload?.modules) && payload.modules.length === 8],
  ['no module query errors', Array.isArray(payload?.modules) && payload.modules.every(module => module.status === 'ok')],
];
let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\n`);
  if (!passed) failed = true;
}
for (const module of payload?.modules || []) {
  const state = module.status === 'ok' ? (module.count > 0 ? 'POPULATED' : 'EMPTY — awaiting approved content') : 'ERROR';
  process.stdout.write(`MODULE ${module.module}: ${state} (count=${module.count ?? 'unknown'})\n`);
}
if (!response.ok || failed) process.exitCode = 1;
