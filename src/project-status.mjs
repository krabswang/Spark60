import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const REQUIRED_PATHS = [
  'AGENTS.md',
  'README.md',
  'config/feishu-base.json',
  'config/feishu-fields.json',
  'config/feishu-v001-record.json',
  'docs/第一阶段执行说明.md',
  'docs/environment-report.md',
  'docs/飞书多维表格字段.md',
  'templates/Claude视频内容包模板.md',
  'tracking/videos.csv',
  'Videos/V001/01_Claude内容包.md',
  'Videos/V001/02_产品资料',
  'Videos/V001/03_数字人口播',
  'Videos/V001/04_ComfyUI图片',
  'Videos/V001/05_AI动态素材',
  'Videos/V001/06_剪辑工程',
  'Videos/V001/07_最终成片',
];

const TRACKING_HEADER =
  '视频编号,选题,目标人群,脚本状态,数字人状态,图片状态,动态素材状态,剪辑状态,审核状态,发布时间,成片位置,制作费用元,备注';

export async function inspectProject(projectRoot) {
  const missingPaths = [];
  for (const relativePath of REQUIRED_PATHS) {
    try {
      await access(join(projectRoot, relativePath));
    } catch {
      missingPaths.push(relativePath);
    }
  }

  const problems = [];
  if (missingPaths.length === 0) {
    const template = await readFile(
      join(projectRoot, 'templates/Claude视频内容包模板.md'),
      'utf8',
    );
    const headingCount = [...template.matchAll(/^##\s+/gm)].length;
    if (headingCount !== 13) {
      problems.push(`Claude 内容包模板应有 13 个章节，实际为 ${headingCount} 个。`);
    }

    const tracking = await readFile(
      join(projectRoot, 'tracking/videos.csv'),
      'utf8',
    );
    const firstLine = tracking.replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0];
    if (firstLine !== TRACKING_HEADER) {
      problems.push('本地制作台账表头不符合项目标准。');
    }
  }

  return {
    ok: missingPaths.length === 0 && problems.length === 0,
    missingPaths,
    problems,
  };
}
