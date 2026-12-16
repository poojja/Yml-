// Reads Playwright's JSON report and prints passed / failed / FLAKY counts.
// In GitHub Actions it writes to the job summary page, so nobody has to dig through logs.
// Usage: node scripts/test-summary.js [path/to/results.json]
const fs = require('fs');

const file = process.argv[2] || 'reports/results.json';
if (!fs.existsSync(file)) {
  console.log(`No report at ${file} (tests may not have run).`);
  process.exit(0);
}

const report = JSON.parse(fs.readFileSync(file, 'utf8'));
const rows = { expected: [], unexpected: [], flaky: [], skipped: [] };

function walk(suite, path) {
  for (const spec of suite.specs || []) {
    for (const t of spec.tests || []) {
      const name = [...path, spec.title].filter(Boolean).join(' › ');
      (rows[t.status] || (rows[t.status] = [])).push(`${name}  [${t.projectName}]`);
    }
  }
  for (const child of suite.suites || []) walk(child, [...path, child.title]);
}
for (const s of report.suites || []) walk(s, [s.title]);

const lines = [
  `## Test summary — ${process.env.SUITE_NAME || 'tests'}`,
  '',
  '| Passed | Failed | Flaky (passed on retry) | Skipped |',
  '|---|---|---|---|',
  `| ${rows.expected.length} | ${rows.unexpected.length} | ${rows.flaky.length} | ${rows.skipped.length} |`,
  '',
];
if (rows.unexpected.length) lines.push('### ❌ Failed', ...rows.unexpected.map((n) => `- ${n}`), '');
if (rows.flaky.length) {
  lines.push(
    '### ⚠️ Flaky — passed only on retry. Fix it or tag @quarantine with an owner.',
    ...rows.flaky.map((n) => `- ${n}`),
    '',
  );
}

const out = lines.join('\n');
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
