# SchedLab — AI 原生软件开发工作流构建与实践

[![CI Quality Gate](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/ci.yml)
[![Deploy SchedLab to GitHub Pages](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/deploy-pages.yml)

> **在线体验（GitHub Pages）**：[https://eliminatorttzw.github.io/schedlab-ai-workflow/](https://eliminatorttzw.github.io/schedlab-ai-workflow/)
> **契约追踪（Issues & Milestones）**：[Issues (#1–#5)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/issues?q=is%3Aissue) · [Milestones (M1–M5)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/milestones?state=closed)

本项目是软件工程课程大作业《AI 原生时代的软件开发工作流构建与实践》的完整落地实践。项目围绕一套**契约驱动、人机边界清晰的五阶段 AI 原生开发工作流**，以纯前端交互式 CPU 进程调度算法仿真实验室 **SchedLab**（支持 FCFS / SJF / SRTF / Round-Robin / Priority+Aging 老化防饥饿、双策略同屏同步竞速、实时就绪队列透视与 URL Hash 工作负载分享）为验证载体，在公开 GitHub 仓库中打通从结构化契约 Issue、原型设计、特性分支 PR 到 GitHub Actions 质量门禁与 GitHub Pages 自动部署的全链路闭环。

---

## 一、AI 原生五阶段软件工程工作流架构

![SchedLab AI 原生软件开发五阶段人机协同闭环工作流](docs/assets/ai-workflow-architecture.png)

> 架构图同时提供矢量版 [ai-workflow-architecture.svg](docs/assets/ai-workflow-architecture.svg) 与可二次编辑的 Draw.io 源文件 [ai-workflow-architecture.drawio](docs/assets/ai-workflow-architecture.drawio)。

### 五个核心阶段与人机边界设计

| 阶段 | AI 编程助手角色 | 人类工程师审核 / 决策点（Human Gate） | 阶段契约与工程产物 |
| :--- | :--- | :--- | :--- |
| **01 需求分析与契约化** | 将自然语言拆解为 TypeScript Schema、调度不变量与 Given-When-Then 验收用例 | **Gate 1：契约签收**——划定范围、确认数据结构与不可逾越的分层红线 | [prompt_contract.md](prompt_contract.md)、GitHub Issues（`#1`–`#5`） |
| **02 原型与设计** | 生成布局线框原型、Swiss Editorial 双配色设计 Token 与交互规范 | **Gate 2：原型拍板**——确定工业编辑风视觉方向、双主题无障碍标准与信息层级 | [wireframe.svg](docs/prototype/wireframe.svg)、[DESIGN.md](docs/prototype/DESIGN.md) |
| **03 核心开发实现** | 在 VS Code 中按分层红线实现纯 TS 调度引擎与薄委托 React 工作台 | 监督 `src/core/` 零 DOM 依赖边界，拦截过度设计与需求漂移 | `src/core/`、`src/components/` |
| **04 版本控制与协作** | 按小步原子粒度编写 Conventional Commits，发起关联 Issue 的 PR 并声明 AI 占比 | **Gate 3：PR 合并门禁**——逐行核查 Diff、AI 贡献估算表与 CI 绿灯后批准合入 | Feature Branches、PR `#6`–`#10`、Milestones `M1`–`M5` |
| **05 测试与质量保障** | 生成覆盖边界条件的 Vitest 单元测试；遇 CI 报错或实测偏差先升级契约再修复 | 真机浏览器验收视觉对比度与交互细节，沉淀上下文工程反思 | `tests/`（25 项单测）、GitHub Actions、[Reflection.md](docs/Reflection.md) |

---

## 二、工具链组合与闭环配置

| 环节 | 选用工具 | 落地方式与联动位置 |
| :--- | :--- | :--- |
| **需求与任务管理** | GitHub Issues + Milestones | 结构化契约模板 [.github/ISSUE_TEMPLATE/feature_contract.yml](.github/ISSUE_TEMPLATE/feature_contract.yml)，5 个契约 Issue（`#1`–`#5`）通过 `Closes #N` 与 PR 自动联动闭环 |
| **开发与 AI 协作** | VS Code + Git + GitHub + Antigravity | 全局契约 [prompt_contract.md](prompt_contract.md)（已演进至 `v1.1.0`）通过 [AGENTS.md](AGENTS.md) 与 [.cursorrules](.cursorrules) 自动加载；[.vscode/settings.json](.vscode/settings.json) 统一 Lint 与行尾规范 |
| **版本与 PR 门禁** | GitHub PR Template + Actions Commit Check | [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) 强制填写 AI 贡献占比估算表；CI 自动校验 PR 标题与每一条 Commit 符合 Conventional Commits |
| **测试与持续部署** | TypeScript + ESLint + Vitest + GitHub Actions + GitHub Pages | [.github/workflows/ci.yml](.github/workflows/ci.yml) 执行类型、Lint、单测覆盖率与构建四重门禁；[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) 在合并 `main` 后自动构建并发布上线 |

---

## 三、SchedLab 实测界面与核心特性

### 核心能力
- **纯 TypeScript 调度核心与界面彻底解耦（`src/core/`，语句覆盖率 95.08%，函数覆盖率 100%）**：完整实现 **FCFS**、**SJF**、**SRTF**、**Round-Robin（可调时间片 Quantum）** 与 **Priority（可切换抢占与 Aging 老化防饥饿）**，内置无缝甘特时间片合并、Jain 公平性指数、确定性 `mulberry32` 场景生成器与严格校验外部输入的 `#workload=...` URL 编解码器。
- **双策略同屏同步竞速模式**：左右两套调度器共享同一份 `ProcessSpec[]` 单一事实来源，同步按 Tick 游标推进甘特图示波器。在经典**护航效应（Convoy Effect）**下，`SRTF` 相对 `FCFS` 平均等待时间直降 **75.0%**（`2.40t` vs `9.60t`），平均响应从 `9.60t` 压缩至 `0.80t`；在**饥饿陷阱（Starvation Trap）**下，开启 `Aging=2t` 可消除低优先级作业饥饿并将 Jain 公平性指数由 `0.698` 提升至 `0.841`。
- **Swiss Editorial 工业编辑风与无障碍双主题**：融合新闻暖纸 / 午夜冷瓷双配色（`Swiss Vermilion` / `Cyber Cyan`）、地形等高线暗纹、紧缩无衬线 × 杂志衬线同行混排、SVG 斜角切口 KPI 卡片、实时 Ready Queue 透视与键盘快捷键（`Space` / `←` / `→`）。

### 线上实测预览

**1. Swiss Vermilion 浅色暖纸主工作台（护航效应 + SRTF 实时示波器）**
![SchedLab 浅色暖纸模式](docs/assets/demo-light.png)

**2. 双策略同屏同步竞速（FCFS vs SRTF · Sync Tick 08/20，未执行切片清晰可读）**
![SchedLab 双策略同屏同步竞速](docs/assets/demo-race.png)

**3. Cyber Cyan 深色模式（契约 `v1.1.0` 引入 `--surface-inverse` 修复选中态对比度后实测）**
![SchedLab 深色 Cyber Cyan 模式](docs/assets/demo-dark.png)

---

## 四、特性分支与 PR 全链路工程追溯记录

| PR | 特性分支 | 关联 Issue | 核心交付内容 | AI 贡献估算 | CI 状态 |
| :--- | :--- | :---: | :--- | :---: | :---: |
| [#6](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/6) | `chore/workflow-and-ci` | Closes #1 | 五阶段工作流架构图、`prompt_contract.md` (`v1.0.0`)、原型文档与双 Actions 门禁 | ~85% | Pass |
| [#7](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/7) | `feat/core-engine` | Closes #2 | 纯 TS 调度核心（5 种算法 + Aging 防饥饿 + 确定性预设）与 15 项不变量单测 | ~86% | Pass |
| [#8](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/8) | `feat/schedlab-ui` | Closes #3 | Swiss Editorial 双主题工作台 + 真机巡检 5 项对比度/UX 修复与契约升级 (`v1.1.0`) | ~84% | Pass |
| [#9](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/9) | `feat/compare-and-share` | Closes #4 | 双策略同屏同步竞速、`#workload=...` URL 分享编解码器与 25 项完整单测（覆盖率 95.08%） | ~87% | Pass |
| [#10](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/10) | `fix/polish-race-and-theme` | Refs #4, #5 | 线上视觉精修：双策略示波器 0px 水平对齐与消除深浅主题切换色彩滞后 | ~75% | Pass |
| [#11](https://github.com/Eliminatorttzw/schedlab-ai-workflow/pull/11) | `docs/reflection-and-release` | Closes #5 | GitHub Pages 线上实测高清截图、README 终版完善与真实工程反思报告 `docs/Reflection.md` | ~78% | Pass |

---

## 五、本地开发与质量门禁验证

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 一键执行完整质量门禁（typecheck + eslint + vitest + vite build）
npm run check

# 查看 src/core 单元测试覆盖率
npm run test:coverage
```

---

## 六、作业交付物导航

1. **项目总览与工作流架构图**：[README.md](README.md) · [ai-workflow-architecture.png](docs/assets/ai-workflow-architecture.png)（附 `.svg` 与 `.drawio` 源文件）
2. **全局 AI 协作规范文件**：[prompt_contract.md](prompt_contract.md) · [AGENTS.md](AGENTS.md) · [.cursorrules](.cursorrules)
3. **原型与设计规范**：[wireframe.svg](docs/prototype/wireframe.svg) · [DESIGN.md](docs/prototype/DESIGN.md)
4. **应用源码与单元测试**：`src/`（核心引擎 `src/core/` 与交互界面 `src/components/`）· `tests/`（7 个测试文件、25 个单元测试）
5. **反思与总结报告**：[docs/Reflection.md](docs/Reflection.md)
