#!/usr/bin/env node

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { validateContentPackage } from '../src/content-package.mjs';

const inputPath = process.argv[2];

if (!inputPath) {
  console.error('用法：node scripts/check-content-package.mjs <内容包.md>');
  process.exitCode = 1;
} else {
  try {
    const absolutePath = resolve(inputPath);
    const markdown = await readFile(absolutePath, 'utf8');
    const result = validateContentPackage(markdown);

    console.log(`检查文件：${absolutePath}`);
    if (result.videoId) console.log(`视频编号：${result.videoId}`);
    printList('缺少章节', result.missingSections);
    printList('空白章节', result.emptySections);
    printList('错误', result.errors);
    printList('提醒', result.warnings);

    if (result.ok) {
      console.log('结果：内容包结构完整，可以进入素材准备。');
    } else {
      console.log('结果：内容包尚未就绪，请先补齐后再制作。');
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`读取内容包失败：${error.message}`);
    process.exitCode = 1;
  }
}

function printList(label, items) {
  if (items.length === 0) return;
  console.log(`${label}：`);
  for (const item of items) console.log(`- ${item}`);
}
