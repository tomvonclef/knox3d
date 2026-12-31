// The map audit measures correctly and pipeline/patch_data.py is safe to run. The tests are in Python: tools/audit/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../tools/audit/test/', import.meta.url));
const python = [process.env.AUDIT_VENV && `${process.env.AUDIT_VENV}/bin/python`, 'python3'].filter(Boolean)
  .find(p => spawnSync(p, ['-c', 'import numpy, scipy, shapely, pyproj, PIL']).status === 0);
const skip = python ? false : 'needs Python with numpy, scipy, shapely, pyproj and Pillow. tools/audit/run.sh installs them and runs these tests. Or run: AUDIT_VENV=<its work folder>/venv node --test test/audit.test.js';

for (const file of readdirSync(dir).filter(f => /^test_.*\.py$/.test(f))) test(`audit: ${file}`, { skip }, () => {
  const r = spawnSync(python, ['-W', 'ignore', dir + file], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  assert.equal(r.status, 0, r.stderr);
});
