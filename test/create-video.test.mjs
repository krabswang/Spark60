import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createVideo } from '../src/create-video.mjs';

test('创建标准视频目录并填入视频编号', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'spark60-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'templates'));
  await writeFile(
    join(root, 'templates', 'Claude视频内容包模板.md'),
    '## 视频编号\n\n<!-- 例如：V001 -->\n',
    'utf8',
  );

  const target = await createVideo(root, 'V002');

  assert.equal(existsSync(join(target, '07_最终成片')), true);
  assert.equal(
    await readFile(join(target, '01_Claude内容包.md'), 'utf8'),
    '## 视频编号\n\nV002\n',
  );
});

test('拒绝无效视频编号且不创建目录', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'spark60-'));
  t.after(() => rm(root, { recursive: true, force: true }));

  await assert.rejects(
    createVideo(root, 'video-2'),
    /视频编号必须使用 V 加三位数字，例如 V002。/,
  );
  assert.equal(existsSync(join(root, 'Videos', 'video-2')), false);
});

test('目标已存在时不覆盖内容', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'spark60-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const existing = join(root, 'Videos', 'V002');
  await mkdir(existing, { recursive: true });
  await writeFile(join(existing, '保留.txt'), '不能覆盖', 'utf8');

  await assert.rejects(createVideo(root, 'V002'), /目标已存在：V002/);
  assert.equal(await readFile(join(existing, '保留.txt'), 'utf8'), '不能覆盖');
});
