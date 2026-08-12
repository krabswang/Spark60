import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('项目总验证区分骨架通过和 V001 待提供', () => {
  const result = spawnSync(
    'powershell.exe',
    [
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      resolve(projectRoot, 'scripts/verify-project.ps1'),
    ],
    { encoding: 'utf8' },
  );

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /PASS: project skeleton and automated checks/);
  assert.match(result.stdout, /INFO: V001 content package is pending/);
});
