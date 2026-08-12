import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { inspectProject } from '../src/project-status.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('第一阶段项目骨架完整', async () => {
  const result = await inspectProject(projectRoot);

  assert.equal(result.ok, true, JSON.stringify(result, null, 2));
  assert.deepEqual(result.missingPaths, []);
  assert.deepEqual(result.problems, []);
});

test('报告缺少的飞书字段文件', async (t) => {
  const emptyRoot = await mkdtemp(join(tmpdir(), 'spark60-empty-'));
  t.after(() => rm(emptyRoot, { recursive: true, force: true }));

  const result = await inspectProject(emptyRoot);

  assert.ok(result.missingPaths.includes('config/feishu-base.json'));
  assert.ok(result.missingPaths.includes('config/feishu-fields.json'));
  assert.ok(result.missingPaths.includes('config/feishu-v001-record.json'));
  assert.ok(result.missingPaths.includes('docs/飞书多维表格字段.md'));
});
