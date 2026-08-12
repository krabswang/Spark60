# Spark60 Phase One Bootstrap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立可重复使用的第一阶段项目骨架，让 V001 能接收 Claude 内容包、自动检查完整性、记录制作状态，并留下本机环境核查结果。

**Architecture:** 使用零第三方依赖的 Node.js 脚本处理内容包检查和视频目录创建；使用 PowerShell 采集 Windows、显卡和已安装软件信息。所有外部平台操作保持人工授权，本阶段不充值、不发布、不写入用户账号。

**Tech Stack:** Windows PowerShell 5.1、Node.js 24 内置模块、Node test runner、Markdown、CSV、Git

## Global Constraints

- 最终目标是每月 60 条、每条约 3 分钟、1080×1920 竖屏。
- 数字人每条总时长控制在 35～50 秒。
- 第一阶段先跑通一条视频，不安装全部工具，不做自动发布。
- 不修改 Claude 已完成的脚本，只报告缺项和风险。
- 产品参数必须有资料来源。
- 未经确认，不得充值、购买会员、发布视频或修改账号重要设置。
- 所有用户说明使用简单、直接的中文。

---

### Task 1: 项目骨架和第一阶段说明

**Files:**
- Create: `.gitignore`
- Create: `README.md`
- Create: `docs/第一阶段执行说明.md`
- Create: `templates/Claude视频内容包模板.md`
- Create: `tracking/videos.csv`
- Create: `Videos/V001/01_Claude内容包.md`
- Create: `Videos/V001/02_产品资料/.gitkeep`
- Create: `Videos/V001/03_数字人口播/.gitkeep`
- Create: `Videos/V001/04_ComfyUI图片/.gitkeep`
- Create: `Videos/V001/05_AI动态素材/.gitkeep`
- Create: `Videos/V001/06_剪辑工程/.gitkeep`
- Create: `Videos/V001/07_最终成片/.gitkeep`

**Interfaces:**
- Consumes: `AGENTS.md` 的目录和验收要求。
- Produces: V001 标准目录、内容包模板、本地制作台账。

- [ ] **Step 1: 创建静态文件并写入明确内容**

`tracking/videos.csv` 首行固定为：

```csv
视频编号,选题,目标人群,脚本状态,数字人状态,图片状态,动态素材状态,剪辑状态,审核状态,发布时间,成片位置,制作费用元,备注
V001,,,待提供,未开始,未开始,未开始,未开始,未审核,,,,
```

- [ ] **Step 2: 核对模板包含 13 个必需章节**

Run: `Select-String -LiteralPath templates/Claude视频内容包模板.md -Pattern '^## '`
Expected: 输出 13 个章节标题。

- [ ] **Step 3: 提交骨架**

```powershell
git add -- .gitignore README.md docs/第一阶段执行说明.md templates tracking Videos
git commit -m "chore: scaffold Spark60 phase one"
```

### Task 2: 内容包检查器

**Files:**
- Create: `test/content-package.test.mjs`
- Create: `src/content-package.mjs`
- Create: `scripts/check-content-package.mjs`
- Create: `package.json`

**Interfaces:**
- Consumes: UTF-8 Markdown 字符串。
- Produces: `validateContentPackage(markdown): { ok: boolean, missingSections: string[], warnings: string[] }`。
- Produces: CLI exit code 0 表示完整，exit code 1 表示缺项或文件不可读。

- [ ] **Step 1: 写缺少章节时失败的测试**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {validateContentPackage} from '../src/content-package.mjs';

test('报告缺少的必需章节', () => {
  const result = validateContentPackage('# V001\n\n## 视频编号\nV001');
  assert.equal(result.ok, false);
  assert.ok(result.missingSections.includes('视频标题'));
});
```

- [ ] **Step 2: 运行测试并确认因为模块不存在而失败**

Run: `node --test test/content-package.test.mjs`
Expected: FAIL，原因是找不到 `src/content-package.mjs`。

- [ ] **Step 3: 实现最小检查逻辑**

实现固定 13 个章节、空章节、视频编号格式 `V` 加三位数字、来源为空时的警告。

- [ ] **Step 4: 运行单元测试**

Run: `node --test`
Expected: 所有测试通过，0 failed。

- [ ] **Step 5: 运行 V001 实际检查**

Run: `node scripts/check-content-package.mjs Videos/V001/01_Claude内容包.md`
Expected: 模板状态明确显示“待填写”，并以 exit code 1 阻止误进入制作。

- [ ] **Step 6: 提交检查器**

```powershell
git add -- package.json src scripts/check-content-package.mjs test
git commit -m "feat: validate Claude content packages"
```

### Task 3: 新视频目录创建器

**Files:**
- Create: `test/create-video.test.mjs`
- Create: `src/create-video.mjs`
- Create: `scripts/create-video.mjs`

**Interfaces:**
- Consumes: `createVideo(root, 'V002')`。
- Produces: 与 V001 相同的七个项目，并拒绝无效编号和已存在目录。

- [ ] **Step 1: 写创建 V002 的失败测试**

```js
test('创建标准视频目录并复制内容包模板', async () => {
  const target = await createVideo(tempRoot, 'V002');
  assert.equal(await exists(join(target, '01_Claude内容包.md')), true);
  assert.equal(await exists(join(target, '07_最终成片')), true);
});
```

- [ ] **Step 2: 运行测试并确认模块不存在**

Run: `node --test test/create-video.test.mjs`
Expected: FAIL，原因是找不到 `src/create-video.mjs`。

- [ ] **Step 3: 实现安全创建逻辑**

只接受 `^V\d{3}$`，目标已存在时停止，不覆盖任何文件。

- [ ] **Step 4: 运行全部测试**

Run: `node --test`
Expected: 全部通过，0 failed。

- [ ] **Step 5: 提交创建器**

```powershell
git add -- src/create-video.mjs scripts/create-video.mjs test/create-video.test.mjs
git commit -m "feat: scaffold video workspaces"
```

### Task 4: 本机环境报告

**Files:**
- Create: `scripts/audit-environment.ps1`
- Create: `test/audit-environment.test.ps1`
- Create: `docs/environment-report.md`

**Interfaces:**
- Consumes: Windows CIM、`nvidia-smi`、命令路径和卸载注册表。
- Produces: UTF-8 Markdown 报告，包含系统、CPU、内存、磁盘、GPU、驱动、Git、Node、Python、FFmpeg、Chrome、剪辑软件、ComfyUI。

- [ ] **Step 1: 写报告字段失败测试**

测试运行审计脚本后，断言报告包含 `## 系统`、`## 显卡`、`## 命令行工具`、`## 现有软件` 四个标题。

- [ ] **Step 2: 运行测试并确认脚本不存在**

Run: `powershell -ExecutionPolicy Bypass -File test/audit-environment.test.ps1`
Expected: FAIL，原因是找不到审计脚本。

- [ ] **Step 3: 实现只读审计脚本**

脚本不得安装、更新或删除软件；不可读取浏览器密码、令牌或环境变量内容。

- [ ] **Step 4: 生成当前报告并测试**

Run: `powershell -ExecutionPolicy Bypass -File scripts/audit-environment.ps1 -OutputPath docs/environment-report.md`
Run: `powershell -ExecutionPolicy Bypass -File test/audit-environment.test.ps1`
Expected: 报告生成且测试通过。

- [ ] **Step 5: 提交环境报告**

```powershell
git add -- scripts/audit-environment.ps1 test/audit-environment.test.ps1 docs/environment-report.md
git commit -m "feat: add repeatable environment audit"
```

### Task 5: 飞书字段映射和项目总验证

**Files:**
- Create: `docs/飞书多维表格字段.md`
- Create: `scripts/verify-project.ps1`
- Create: `test/project-structure.test.ps1`

**Interfaces:**
- Consumes: 项目目录、Node 测试、V001 内容包检查器。
- Produces: 本地台账到飞书多维表格的一对一字段清单；项目验证 exit code 0/1。

- [ ] **Step 1: 写项目结构失败测试**

断言必需文件、七个 V001 项目、台账表头和 13 个模板章节存在。

- [ ] **Step 2: 运行测试并确认验证脚本不存在**

Run: `powershell -ExecutionPolicy Bypass -File test/project-structure.test.ps1`
Expected: FAIL，原因是验证脚本未创建。

- [ ] **Step 3: 实现总验证和飞书字段文档**

飞书字段必须包含视频编号、选题、产品资料、目标人群、脚本状态、数字人状态、图片状态、动态素材状态、剪辑状态、审核状态、发布时间、成片位置、制作费用、发布数据；建表属于外部写入，等待用户授权和登录后执行。

- [ ] **Step 4: 运行完整验证**

Run: `powershell -ExecutionPolicy Bypass -File scripts/verify-project.ps1`
Expected: 项目结构和自动化测试通过；V001 因内容尚未提供而显示“未就绪”，但这不算项目骨架失败。

- [ ] **Step 5: 检查工作树和提交**

```powershell
git diff --check
git status --short
git add -- docs/飞书多维表格字段.md scripts/verify-project.ps1 test/project-structure.test.ps1
git commit -m "chore: verify phase one readiness"
```
