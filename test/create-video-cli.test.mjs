import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('命令行创建指定项目中的视频目录', async (t) => {
  const tempRoot = await mkdtemp(join(tmpdir(), 'spark60-cli-'));
  t.after(() => rm(tempRoot, { recursive: true, force: true }));
  await mkdir(join(tempRoot, 'templates'));
  await writeFile(
    join(tempRoot, 'templates', 'Claude视频内容包模板.md'),
    '## 视频编号\n\n<!-- 例如：V001 -->\n',
    'utf8',
  );

  const result = spawnSync(
    process.execPath,
    [resolve(projectRoot, 'scripts/create-video.mjs'), 'V002', tempRoot],
    { encoding: 'utf8' },
  );

  assert.equal(result.status, 0);
  assert.match(result.stdout, /已创建：V002/);
  assert.equal(existsSync(join(tempRoot, 'Videos', 'V002')), true);
});
