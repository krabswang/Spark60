import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ASSET_DIRECTORIES = [
  '02_产品资料',
  '03_数字人口播',
  '04_ComfyUI图片',
  '05_AI动态素材',
  '06_剪辑工程',
  '07_最终成片',
];

export async function createVideo(projectRoot, videoId) {
  if (!/^V\d{3}$/.test(videoId)) {
    throw new Error('视频编号必须使用 V 加三位数字，例如 V002。');
  }

  const videosRoot = join(projectRoot, 'Videos');
  const target = join(videosRoot, videoId);
  await mkdir(videosRoot, { recursive: true });
  try {
    await mkdir(target);
  } catch (error) {
    if (error.code === 'EEXIST') {
      throw new Error(`目标已存在：${videoId}`);
    }
    throw error;
  }

  const templatePath = join(
    projectRoot,
    'templates',
    'Claude视频内容包模板.md',
  );
  const template = await readFile(templatePath, 'utf8');
  const contentPackage = template.replace(
    '<!-- 例如：V001 -->',
    videoId,
  );
  await writeFile(join(target, '01_Claude内容包.md'), contentPackage, 'utf8');

  await Promise.all(
    ASSET_DIRECTORIES.map((directory) =>
      mkdir(join(target, directory), { recursive: false }),
    ),
  );

  return target;
}
