import test from 'node:test';
import assert from 'node:assert/strict';

import { validateContentPackage } from '../src/content-package.mjs';

test('报告缺少的必需章节', () => {
  const result = validateContentPackage('# V001\n\n## 视频编号\n\nV001');

  assert.equal(result.ok, false);
  assert.ok(result.missingSections.includes('视频标题'));
});

test('把只有说明注释的章节视为空白', () => {
  const markdown = REQUIRED_MARKDOWN.replace(
    '## 视频标题\n\n合格标题',
    '## 视频标题\n\n<!-- 请填写 -->',
  );

  const result = validateContentPackage(markdown);

  assert.equal(result.ok, false);
  assert.deepEqual(result.emptySections, ['视频标题']);
});

test('拒绝不是 V 加三位数字的视频编号', () => {
  const markdown = REQUIRED_MARKDOWN.replace('\nV001\n', '\n第一条\n');

  const result = validateContentPackage(markdown);

  assert.equal(result.ok, false);
  assert.equal(result.videoId, '第一条');
  assert.deepEqual(result.errors, ['视频编号必须使用 V 加三位数字，例如 V001。']);
});

test('提醒尚未核实的产品参数', () => {
  const markdown = REQUIRED_MARKDOWN.replace(
    '参数来源：产品说明书.pdf',
    '关键参数未核实，等待产品说明书。',
  );

  const result = validateContentPackage(markdown);

  assert.equal(result.ok, true);
  assert.deepEqual(result.warnings, [
    '产品参数和资料来源中含有“未核实”，成片前必须人工确认。',
  ]);
});

test('完整内容包通过检查', () => {
  const result = validateContentPackage(REQUIRED_MARKDOWN);

  assert.equal(result.ok, true);
  assert.deepEqual(result.missingSections, []);
  assert.deepEqual(result.emptySections, []);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

const REQUIRED_MARKDOWN = `# Spark60 Claude 视频内容包

## 视频编号

V001

## 视频标题

合格标题

## 目标观众

需要解决问题的人

## 核心观点

一个清楚的观点

## 完整脚本

这是完整脚本。

## 数字人台词

这是数字人台词。

## 镜头表

0-10秒｜数字人｜开场

## ComfyUI图片生成要求

本条不需要，使用产品实拍图。

## 可灵或即梦的视频生成要求

本条不需要，使用产品实拍视频。

## 封面文字

封面文字

## 发布简介

发布简介

## 产品参数和资料来源

参数来源：产品说明书.pdf

## 需要人工确认的内容

无
`;
