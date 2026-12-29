import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Minimum percentages: lines, branches, functions. Missing modules also fail CI.
const targets = {
  'supabase/functions/_shared/scoring.ts':[100,100,100],
  'supabase/functions/_shared/report.ts':[95,90,100],
  'supabase/functions/_shared/session.ts':[95,90,95],
  'supabase/functions/_shared/api.ts':[90,85,90],
  'supabase/functions/_shared/bank.ts':[95,90,95],
  'src/config/settings.ts':[85,80,85],
  'src/lib/articles.ts':[85,80,85],
};
mkdirSync('coverage',{ recursive:true });
const report = 'coverage/lcov.info';
const run = spawnSync(process.execPath,[
  '--test','--experimental-test-coverage',
  ...Object.keys(targets).map(path => `--test-coverage-include=${path}`),
  '--test-reporter=spec','--test-reporter-destination=stdout',
  '--test-reporter=lcov',`--test-reporter-destination=${report}`,
  'tests/unit/**/*.test.ts','tests/integration/**/*.test.ts',
],{ encoding:'utf8',stdio:['ignore','pipe','inherit'] });
if (run.error) throw run.error;
process.stdout.write(run.stdout);
writeFileSync('coverage/coverage-summary.txt',run.stdout);
if (run.status !== 0) process.exit(run.status ?? 1);

const records = readFileSync(report,'utf8').replaceAll('\\','/').split('end_of_record');
for (const [path,minimum] of Object.entries(targets)) {
  const record = records.find(r => r.split(/\r?\n/).includes(`SF:${path}`));
  if (!record) throw new Error(`No coverage collected for ${path}`);
  const counts = Object.fromEntries(record.split(/\r?\n/).map(line => line.split(':')));
  for (const [i,metric] of ['L','BR','FN'].entries()) {
    const total = Number(counts[metric+'F']);
    const hits = Number(counts[metric+'H']);
    if (!(hits * 100 >= total * minimum[i])) {
      console.error(`${path}: ${['lines','branches','functions'][i]} ${hits}/${total} below ${minimum[i]}%`);
      process.exitCode = 1;
    }
  }
}
