# FolioMark — AI 原生软件开发工作流构建与实践

[![CI Quality Gate](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/deploy-pages.yml)

> **在线体验（GitHub Pages）**：[https://eliminatorttzw.github.io/schedlab-ai-workflow/](https://eliminatorttzw.github.io/schedlab-ai-workflow/)
> **在线课堂演示（8 页宽屏 HTML）**：[https://eliminatorttzw.github.io/schedlab-ai-workflow/presentation.html](https://eliminatorttzw.github.io/schedlab-ai-workflow/presentation.html)
> **契约追踪（Issues & Milestones）**：[Issues](https://github.com/Eliminatorttzw/schedlab-ai-workflow/issues?q=is%3Aissue) · [Milestones](https://github.com/Eliminatorttzw/schedlab-ai-workflow/milestones?state=closed)

本项目是软件工程课程大作业《AI 原生时代的软件开发工作流构建与实践》的完整落地实践。项目围绕一套**契约驱动、人机边界清晰的五阶段 AI 原生开发工作流**，落地开发了一款面向学生与开发者的实用 Web 工具——**FolioMark（Markdown 简历即时排版与 ATS 规范体检工作台）**，在公开 GitHub 仓库中完整打通需求契约、原型设计、分层编码、特性分支 PR、GitHub Actions 质量门禁与 GitHub Pages 自动上线的全链路闭环。

---

## 一、AI 原生五阶段软件工程工作流架构

![FolioMark AI 原生软件开发五阶段人机协同闭环工作流](docs/assets/ai-workflow-architecture.png)

> 架构图同时提供矢量版 [ai-workflow-architecture.svg](docs/assets/ai-workflow-architecture.svg) 与可二次编辑的 Draw.io 源文件 [ai-workflow-architecture.drawio](docs/assets/ai-workflow-architecture.drawio)。

### 五个核心阶段与人机边界设计

| 阶段 | AI 编程助手角色 | 人类工程师审核 / 决策点（Human Gate） | 阶段契约与工程产物 |
| :--- | :--- | :--- | :--- |
| **01 需求分析与契约化** | 将自然语言拆解为 TypeScript Schema、安全/ATS 不变量与 Given-When-Then 用例 | **Gate 1：契约签收**——划定实用场景边界、确认数据结构与分层禁区 | [prompt_contract.md](prompt_contract.md)（`v2.1.0`）、契约 Issues |
| **02 原型与设计** | 生成双栏线框原型、Swiss Editorial 双主题 Token 与 A4 打印排版规范 | **Gate 2：原型拍板**——审定 3 套简历模板定位与打印级无障碍对比度 | [wireframe.svg](docs/prototype/wireframe.svg)、[DESIGN.md](docs/prototype/DESIGN.md) |
| **03 核心开发实现** | 在 VS Code 中按分层红线实现纯 TS 解析/ATS/分享内核与纯 React 安全渲染层 | 监控 `src/core/` 零 DOM 依赖与零 `dangerouslySetInnerHTML` 安全红线 | `src/core/resume/`、`src/components/` |
| **04 版本控制与协作** | 按原子粒度编写 Conventional Commits，发起关联 Issue 的 PR 并声明 AI 占比 | **Gate 3：PR 合并门禁**——核查 Diff、AI 贡献估算表与全绿 CI 后批准合入 | Feature Branches、Pull Requests、Milestones |
| **05 测试与质量保障** | 生成覆盖 XSS/ATS/分享边界的 Vitest 单测；遇真机翻车先升级契约再修复 | 真机浏览器执行 XSS 注入、打印排版与双主题验收，沉淀反思报告 | `tests/`（15 项单测）、GitHub Actions、[Reflection.md](docs/Reflection.md) |

---

## 二、工具链组合与闭环配置

| 环节 | 选用工具 | 落地方式与联动位置 |
| :--- | :--- | :--- |
| **需求与任务管理** | GitHub Issues + Milestones | 结构化契约模板 [.github/ISSUE_TEMPLATE/feature_contract.yml](.github/ISSUE_TEMPLATE/feature_contract.yml)，Issues 与 PR `Closes #N` 自动闭环联动 |
| **开发与 AI 协作** | VS Code + Git + GitHub + Antigravity | 全局契约 [prompt_contract.md](prompt_contract.md)（已演进至 `v2.1.0`）通过 [AGENTS.md](AGENTS.md) 与 [.cursorrules](.cursorrules) 自动生效；[.vscode/settings.json](.vscode/settings.json) 统一代码检查与行尾规范 |
| **版本与 PR 门禁** | GitHub PR Template + Actions Commit Check | [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) 强制填写 AI 贡献占比估算表；CI 自动校验 PR 标题与每条 Commit 符合 Conventional Commits |
| **测试与持续部署** | TypeScript + ESLint + Vitest + GitHub Actions + GitHub Pages | [.github/workflows/ci.yml](.github/workflows/ci.yml) 执行类型、Lint、单测覆盖率与生产构建四重门禁；[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) 在合并 `main` 后自动构建发布上线 |

---

## 三、FolioMark 实用能力与线上实测预览

### 核心落地特性
- **纯 TS 简历解析与零 XSS 安全渲染（`src/core/resume/`，语句覆盖率 97.58%，函数覆盖率 100%）**：手写 Markdown 语义解析器支持标题、联系信息、分节时间轴、行内加粗/代码与平衡括号安全链接（严格白名单 `https:` / `http:` / `mailto:`），UI 层 100% 纯 React Token 渲染，杜绝 `dangerouslySetInnerHTML` 注入风险。
- **6 维度实时 ATS 简历规范体检引擎**：实时对联系方式完整性、核心分节结构、量化成果占比、强行动动词、A4 单页字词健康度（320–950）与清洗后工程技术栈关键词进行 0–100 加权打分（S/A/B/C 分级），并输出可执行修改建议。
- **3 套打印级模板 + 一键导出 A4 PDF & 分享**：内置 **瑞士编辑风 / 经典学术风 / 极客一页版** 与 3 套中文求职/保研简历预设，支持快捷语法片段插入、`localStorage` 自动草稿保存、导出 `.md`、`#resume=...` 容错 URL 分享及 `@media print` 所见即所得纯净 A4 PDF 导出。

### 线上实测预览

**1. 浅色 Swiss Vermilion 工作台（前端实习简历 · 瑞士编辑风 + 100/100 ATS 体检）**
![FolioMark 浅色瑞士编辑风主工作台](docs/assets/demo-light.png)

**2. 经典学术保研模板（居中衬线表头 · 无前置孤立竖线联系胶囊实测）**
![FolioMark 经典学术风模板预览](docs/assets/demo-templates.png)

**3. 深色 Cyber Cyan 工作台 + 极客一页版（暗色外壳反色高亮，A4 纸面保持纯白打印对比度）**
![FolioMark 深色 Cyber Cyan 与极客一页版](docs/assets/demo-dark.png)

---

## 四、FolioMark 特性分支与 PR 工程追溯记录

| PR | 特性分支 | 关联 Issue | 核心交付内容 | AI 贡献估算 | CI 状态 |
| :--- | :--- | :---: | :--- | :---: | :---: |
| [#16](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/16) | `docs/foliomark-contract-and-workflow` | Closes #12 | 升级全局契约至 `v2.0.0`、重绘 FolioMark 五阶段工作流图与 A4 原型规范 | ~80% | Pass |
| [#17](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/17) | `feat/foliomark-core` | Closes #13 | 纯 TS Markdown 简历解析器（XSS 白名单）、6 维度 ATS 体检与 UTF-8 分享内核及 4 套单测 | ~86% | Pass |
| [#18](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/18) | `feat/foliomark-ui` | Closes #14 | 双栏实时编辑与 3 套打印级 A4 模板 + 真机 XSS/ATS 语料脱节排雷与契约演进 `v2.1.0` | ~82% | Pass |
| [#19](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/19) | `docs/foliomark-release` | Closes #15 | GitHub Pages 线上 3 模板高清实测截图、终版 README 与反思报告 `docs/Reflection.md` | ~78% | Pass |
| [#21](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/21) | `docs/presentation-and-sync` | Closes #20 | 同步 8 页宽屏投屏演示 HTML、重构深度讲解稿、验收文档与 Pages 演示页自动发布 | ~75% | Pass |

> *注：本仓库前期底座建设与 CI 门禁配置由 PR `#6`（Closes `#1`）奠定，后续在 PR `#16`–`#19` 中将任务三完整升级替换为实际落地工具 FolioMark 并同步全部契约与文档。*

---

## 五、本地开发与验证

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 一键运行完整质量门禁（typecheck + eslint + vitest + vite build）
npm run check

# 查看 src/core 单元测试覆盖率
npm run test:coverage
```

---

## 六、作业交付物导航

1. **项目与工作流总览**：[README.md](README.md) · [工作流架构图](docs/assets/ai-workflow-architecture.png)（附 `.svg` 与 `.drawio`）
2. **全局 AI 协作规范**：[prompt_contract.md](prompt_contract.md) · [AGENTS.md](AGENTS.md) · [.cursorrules](.cursorrules)
3. **原型与设计规范**：[wireframe.svg](docs/prototype/wireframe.svg) · [DESIGN.md](docs/prototype/DESIGN.md)
4. **应用源码与单元测试**：`src/`（`src/core/resume/` + `src/components/`）· `tests/`（6 个测试文件、15 项单元测试，核心覆盖率 **97.58%**）
5. **反思与总结报告**：[docs/Reflection.md](docs/Reflection.md)
6. **课程汇报与验收配套**：[8 页宽屏投屏演示 HTML](docs/presentation/foliomark-presentation.html)（[在线访问](https://eliminatorttzw.github.io/schedlab-ai-workflow/presentation.html)）· [深度汇报讲解稿](docs/presentation/foliomark-speech-script.md) · [验收清单](docs/ACCEPTANCE.md)
