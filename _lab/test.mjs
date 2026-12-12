import assert from 'node:assert/strict';
import { build } from 'esbuild';
const { outputFiles } = await build({
  entryPoints: ['src/policy.ts'],
  bundle: true,
  write: false,
  format: 'esm',
});
const { check, names } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
);
const allowed = [[0, 1, 3, 4], [0, 1, 2, 3, 5], [0, 2, 3, 5], []];
for (let stage = 0; stage < 4; stage++) {
  for (const [i, name] of names.entries()) {
    const test = check(stage, i);
    assert.equal(test.allowed, allowed[stage].includes(i), stage + ' ' + name);
    assert.equal(test.unexpected, stage === 1 && i === 1);
    assert.ok(test.reason);
  }
}
console.log('Passed 28 checks across onboarding, transfer, remediation and departure.');
