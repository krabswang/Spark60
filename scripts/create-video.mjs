#!/usr/bin/env node

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createVideo } from '../src/create-video.mjs';

const videoId = process.argv[2];
const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projectRoot = resolve(process.argv[3] ?? defaultRoot);

if (!videoId) {
  console.error('用法：node scripts/create-video.mjs V002');
  process.exitCode = 1;
} else {
  try {
    const target = await createVideo(projectRoot, videoId);
    console.log(`已创建：${videoId}`);
    console.log(`位置：${target}`);
  } catch (error) {
    console.error(`创建失败：${error.message}`);
    process.exitCode = 1;
  }
}
