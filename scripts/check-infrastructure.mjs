import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [codeql, dependabot, migration, approvalMigration, build, deploy] = await Promise.all([
  read('../.github/workflows/codeql.yml'),
  read('../.github/dependabot.yml'),
  read('../supabase/migrations/20261201104545_media_performance_fk_indexes_20261201.sql'),
  read('../supabase/migrations/20261201113000_news_articles_approved_by_index.sql'),
  read('../.github/workflows/build.yml'),
  read('../.github/workflows/deploy-pages.yml')
]);

const expectedIndexes = [
  ['media_program_schedule', 'created_by'],
  ['media_program_schedule', 'radio_station_id'],
  ['media_program_schedule', 'tv_channel_id'],
  ['media_station_verification_checks', 'created_by'],
  ['media_stream_test_runs', 'tested_by']
];
const checks = [
  ['CodeQL scans JavaScript/TypeScript', codeql.includes('javascript-typescript')],
  ['CodeQL runs on pushes and pull requests', codeql.includes('push:') && codeql.includes('pull_request:')],
  ['CodeQL runs on a weekly schedule', codeql.includes('schedule:') && codeql.includes('cron:')],
  ['CodeQL uses read-only source permission plus security-events write', codeql.includes('security-events: write') && codeql.includes('contents: read')],
  ['Dependabot updates npm dependencies', dependabot.includes('package-ecosystem: npm')],
  ['Dependabot updates GitHub Actions', dependabot.includes('package-ecosystem: github-actions')],
  ...expectedIndexes.map(([table, column]) => [
    'Migration indexes ' + table + '.' + column,
    migration.includes('on public.' + table + ' (' + column + ')')
  ]),
  ['Newsroom approval foreign key is indexed', approvalMigration.includes('on public.news_articles (approved_by)')],
  ['Approval index migration is non-destructive', !/\b(drop|truncate)\s+(table|index|schema)\b/i.test(approvalMigration)],
  ['Migration is non-destructive', !/\b(drop|truncate)\s+(table|index|schema)\b/i.test(migration)],
  ['Build workflow includes infrastructure checks', build.includes('npm run check:infrastructure')],
  ['Pages workflow includes infrastructure checks', deploy.includes('npm run check:infrastructure')]
];

let failed = false;
for (const [label, passed] of checks) {
  process.stdout.write(`${passed ? 'PASS' : 'FAIL'} ${label}\n`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
