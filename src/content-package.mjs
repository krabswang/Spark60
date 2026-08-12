export const REQUIRED_SECTIONS = [
  '视频编号',
  '视频标题',
  '目标观众',
  '核心观点',
  '完整脚本',
  '数字人台词',
  '镜头表',
  'ComfyUI图片生成要求',
  '可灵或即梦的视频生成要求',
  '封面文字',
  '发布简介',
  '产品参数和资料来源',
  '需要人工确认的内容',
];

export function validateContentPackage(markdown) {
  const sections = parseSections(markdown);
  const headings = new Set(sections.keys());
  const missingSections = REQUIRED_SECTIONS.filter(
    (section) => !headings.has(section),
  );
  const emptySections = REQUIRED_SECTIONS.filter(
    (section) => headings.has(section) && normalizeContent(sections.get(section)) === '',
  );
  const videoId = normalizeContent(sections.get('视频编号'));
  const errors = [];
  if (videoId && !/^V\d{3}$/.test(videoId)) {
    errors.push('视频编号必须使用 V 加三位数字，例如 V001。');
  }
  const warnings = [];
  const sourceContent = normalizeContent(sections.get('产品参数和资料来源'));
  if (sourceContent.includes('未核实')) {
    warnings.push('产品参数和资料来源中含有“未核实”，成片前必须人工确认。');
  }

  return {
    ok:
      missingSections.length === 0 &&
      emptySections.length === 0 &&
      errors.length === 0,
    videoId,
    missingSections,
    emptySections,
    errors,
    warnings,
  };
}

function parseSections(markdown) {
  const sections = new Map();
  const matches = [...markdown.matchAll(/^##\s+(.+?)\s*$/gm)];

  for (let index = 0; index < matches.length; index += 1) {
    const current = matches[index];
    const next = matches[index + 1];
    const contentStart = current.index + current[0].length;
    const contentEnd = next?.index ?? markdown.length;
    sections.set(current[1], markdown.slice(contentStart, contentEnd));
  }

  return sections;
}

function normalizeContent(content = '') {
  return content.replace(/<!--[\s\S]*?-->/g, '').trim();
}
