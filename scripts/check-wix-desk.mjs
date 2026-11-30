import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const html = await readFile(new URL('../wix/desk.html', import.meta.url), 'utf8');
const match = html.match(/<script\\s+type=["']module["'][^>]*>([\\s\\S]*?)<\\/script>/i);
if (!match) throw new Error('Could not find the staff desk module script.');

const directory = await mkdtemp(join(tmpdir(), 'media-ghana-desk-'));
const sourceFile = join(directory, 'desk-check.mjs');
try {
  await writeFile(sourceFile, match[1], 'utf8');
  const result = spawnSync(process.execPath, ['--check', sourceFile], { encoding: 'utf8' });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout || 'Staff desk syntax check failed.\\n');
    process.exitCode = result.status || 1;
  } else {
    process.stdout.write('Staff desk module syntax check passed.\\n');
  }
} finally {
  await rm(directory, { recursive: true, force: true });
}
