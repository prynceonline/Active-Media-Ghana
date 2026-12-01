const url = process.env.MEDIA_HOMEPAGE_URL || 'https://mftbsztcfxydadcyedup.supabase.co/functions/v1/media-homepage';
const response = await fetch(url + (url.includes('?') ? '&' : '?') + 'ci=' + Date.now(), { method: 'GET', cache: 'no-store' });
const type = response.headers.get('content-type') || '';
const body = await response.text();
const checks = [
  ['HTTP 200', response.status === 200],
  ['HTML content type', /text\\/html/i.test(type)],
  ['HTML document doctype', /^\\s*<!doctype html>/i.test(body)],
  ['MEDIA ACTIVE GHANA title', /<title>MEDIA ACTIVE GHANA/i.test(body)],
  ['mobile viewport metadata', /name="viewport"/i.test(body)],
  ['newsroom section present', /id="news"/i.test(body)],
  ['television section present', /id="watch"/i.test(body)],
  ['radio section present', /id="listen"/i.test(body)],
  ['studio section present', /id="studio"/i.test(body)],
];
let failed = false;
for (const [label, pass] of checks) {
  process.stdout.write(`${pass ? 'PASS' : 'FAIL'} ${label}\\n`);
  if (!pass) failed = true;
}
process.stdout.write(`HTTP ${response.status} | ${type} | ${body.length} bytes\\n`);
if (!response.ok || failed) process.exitCode = 1;
