# Spark60（星火60计划）

目标：先跑通一条约 3 分钟的 9:16 竖屏视频，再扩展到每月 60 条。

## 当前阶段

现在处于第一阶段：准备 V001。项目已经建立标准目录、Claude 内容包模板、本地制作台账和检查脚本。

开始制作前，先看：

1. [第一阶段执行说明](docs/第一阶段执行说明.md)
2. [V001 Claude 内容包](Videos/V001/01_Claude内容包.md)
3. [环境报告](docs/environment-report.md)
4. [飞书多维表格字段](docs/飞书多维表格字段.md)

飞书台账：[打开 Spark60 制作台账](https://kvcuemnnm8q.feishu.cn/base/SngQbarzLa2l3cs3fO7cCGAXnKg)

## 常用命令

检查 Claude 内容包：

```powershell
node scripts/check-content-package.mjs Videos/V001/01_Claude内容包.md
```

创建下一条视频目录：

```powershell
node scripts/create-video.mjs V002
```

重新生成环境报告：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/audit-environment.ps1 -OutputPath docs/environment-report.md
```

检查整个项目：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/verify-project.ps1
```

## 安全边界

- 不在项目文件中保存密码、验证码、支付信息或 API 密钥。
- 未经确认，不充值、不购买会员、不发布视频。
- 不擅自改写 Claude 已完成的脚本；只报告缺项和风险。
- 产品参数没有来源时，不进入成片。
