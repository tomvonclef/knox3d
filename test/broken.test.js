// Temporary: shows that a failing test turns the pull request red. The next commit takes it back.
import test from 'node:test';
import assert from 'node:assert/strict';
test('broken on purpose', () => assert.equal(1, 2));
