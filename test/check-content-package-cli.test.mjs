import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('不完整的 V001 返回退出码 1 并列出空白章节', () => {
  const result = spawnSync(
    process.execPath,
    [
      resolve(projectRoot, 'scripts/check-content-package.mjs'),
      resolve(projectRoot, 'Videos/V001/01_Claude内容包.md'),
    ],
    { encoding: 'utf8' },
  );

  assert.equal(result.status, 1);
  assert.match(result.stdout, /内容包尚未就绪/);
  assert.match(result.stdout, /视频标题/);
});
