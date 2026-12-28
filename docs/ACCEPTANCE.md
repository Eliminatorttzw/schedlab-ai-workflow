# FolioMark — 软件工程课程大作业最终交付与验收文档

> **项目名称**：FolioMark（AI 原生软件开发工作流与开发者 Markdown 简历即时排版与 ATS 规范体检工作台）
> **公开 GitHub 仓库**：[https://github.com/Eliminatorttzw/schedlab-ai-workflow](https://github.com/Eliminatorttzw/schedlab-ai-workflow)
> **在线体验地址（GitHub Pages）**：[https://eliminatorttzw.github.io/schedlab-ai-workflow/](https://eliminatorttzw.github.io/schedlab-ai-workflow/)
> **在线课堂演示（GitHub Pages）**：[https://eliminatorttzw.github.io/schedlab-ai-workflow/presentation.html](https://eliminatorttzw.github.io/schedlab-ai-workflow/presentation.html)
> **验收日期**：2026-12-28 · **总体验收结论**：**通过（对标 Rubric 优秀档 90–100 分）**

---

## 一、按作业“交付物清单”逐项核对（5 / 5 齐备）

| 清单编号 | 作业交付物要求 | 本项目对应路径与验证状态 | 状态 |
| :---: | :--- | :--- | :---: |
| **1** | `README.md`：项目简介、工具链清单、工作流架构图（图片链接） | `schedlab-ai-workflow/README.md` + `docs/assets/ai-workflow-architecture.{png,svg,drawio}` + 3 张线上实测截图 | **PASS** |
| **2** | `.cursorrules` 或 `prompt_contract.md`：全局 AI 协作规范文件 | `prompt_contract.md`（已演进至 `v2.1.0`）+ `.cursorrules` + `AGENTS.md` 三件套自动生效 | **PASS** |
| **3** | `src/` 或应用源码目录：包含微型项目的完整代码与测试用例 | `src/core/resume/`（纯 TS 解析/ATS/预设/分享内核）+ `src/components/`（双栏编辑器/3 模板 A4 纸面/ATS 切角仪表盘）+ `tests/`（6 文件 / 15 单测，核心语句覆盖率 **97.58%**，函数 **100%**） | **PASS** |
| **4** | GitHub 记录：Issues、规范 Commits、PR（含 AI 占比）、Actions 绿灯 | 全部契约 Issues（含 FolioMark `#12`–`#15`、`#20`）Closed、特性分支 PR（`#16`–`#19`、`#21` 均附 AI 贡献占比估算表）Merged、CI `Conventional Commits Check` + 四重质量门禁 + Pages 部署 **100% 绿灯** | **PASS** |
| **5** | `docs/Reflection.md`：1000 字左右反思与总结报告 | `docs/Reflection.md`（约 1800 字），真实绑定 Commit `8352b2e` / `57ad610` / `59bc93d`，深度复盘提效分布、CI 全绿下 XSS 嵌套括号与 ATS 语料脱节翻车（契约 `v2.1.0`）及工程师核心竞争力 | **PASS** |

---

## 二、课堂演示配套文件（仓库 `docs/presentation/` 与桌面目录已双端同步）
- **宽屏大字号投屏演示 HTML**：`foliomark-presentation.html`（单文件自包含，保持 Swiss Editorial 风格，针对 16:9 教室大屏全面增大字号，采用通俗表达并去除计时器与用时预估，支持 `[N]` 提词器与三模板交互画廊，并同步发布至 GitHub Pages `presentation.html`）
- **课程汇报深度讲解稿**：`foliomark-speech-script.md`（逐页对齐 8 页演示 HTML，重点深化工作流闭环、FolioMark 真实软件开发实践及人类与 AI 角色分工理解，已去除答辩 Q&A 与时长估算，附 4 步线上网页实机演示脚本）
- **完整 Git 仓库副本**：`schedlab-ai-workflow/`（干净 `main...origin/main`，排除 `node_modules` 便于直接压缩提交）

---

## 三、核心实测与质量指标摘要
- **本地与 CI 质量门禁（`npm run check` & `npm run test:coverage`）**：`tsc --noEmit` 0 错误、`eslint .` 0 警告、`vitest` **6 文件 / 15 单测 100% 通过**、`src/core/resume/` 语句覆盖率 **97.58%**（`parser.ts` 98.23%、`ats.ts` 96.17%、`share.ts` 98.68%、`presets.ts` & `types.ts` 100%）。
- **线上 GitHub Pages 真机验收（1440×900）**：11/11 请求 HTTP 200、0 控制台报错、0 水平溢出；注入 `[恶意](javascript:alert(1)) <script>alert(1)</script>` 零弹窗、零 `javascript:` 链接、零尾 `)` 泄漏且不误计 `JavaScript` 关键词；`#resume=corrupted` 畸形哈希安全回退；3 套模板与 `@media print` A4 打印隔离全部验证通过。
