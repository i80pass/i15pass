// C-551 (Dec 7, 2026): next 16.2.10 sat in the critical npm advisory range
// 9.3.4-canary.0 to 16.4.4 (GHSA-2xp9-vwfh-vxw4 and GHSA-2464-fhr4-w9xw,
// remote code execution in the Image Optimization API, which this site uses
// through next/image). This test fails on 16.2.10 and passes on 16.5.1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url)));

function parts(v) {
  return String(v).replace(/^[^0-9]*/, '').split(/[.-]/).slice(0, 3).map(Number);
}
function atLeast(v, min) {
  const a = parts(v), b = parts(min);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

test('next is pinned outside the critical advisory range (above 16.4.4)', () => {
  assert.ok(atLeast(pkg.dependencies.next, '16.4.5'), `package.json next ${pkg.dependencies.next}`);
  assert.ok(atLeast(lock.packages['node_modules/next'].version, '16.4.5'),
    `package-lock next ${lock.packages['node_modules/next'].version}`);
});

test('eslint-config-next matches next, react matches react-dom', () => {
  assert.equal(pkg.devDependencies['eslint-config-next'], pkg.dependencies.next);
  assert.equal(pkg.dependencies.react, pkg.dependencies['react-dom']);
  assert.equal(lock.packages['node_modules/react'].version, lock.packages['node_modules/react-dom'].version);
});
