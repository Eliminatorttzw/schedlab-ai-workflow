# SchedLab — AI 原生软件开发工作流构建与实践

[![CI Quality Gate](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/ci.yml)
[![Deploy SchedLab to GitHub Pages](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Eliminatorttzw/schedlab-ai-workflow/actions/workflows/deploy-pages.yml)

> **在线体验（GitHub Pages）**：[https://eliminatorttzw.github.io/schedlab-ai-workflow/](https://eliminatorttzw.github.io/schedlab-ai-workflow/)
> **契约追踪（Issues & Milestones）**：[Issues](https://github.com/Eliminatorttzw/schedlab-ai-workflow/issues) · [Milestones](https://github.com/Eliminatorttzw/schedlab-ai-workflow/milestones)

本项目是软件工程课程大作业《AI 原生时代的软件开发工作流构建与实践》的完整落地实践，以纯前端交互式 CPU 进程调度算法仿真实验室 **SchedLab**（支持 FCFS / SJF / SRTF / Round-Robin / Priority+Aging、双策略同屏同步竞速与 URL Hash 工作负载分享）验证一套**契约驱动、人机边界清晰的五阶段 AI 原生开发工作流**。

---

## 一、AI 原生五阶段软件工程工作流架构

![SchedLab AI 原生软件开发五阶段人机协同闭环工作流](docs/assets/ai-workflow-architecture.png)

> 架构图同时提供矢量版 [ai-workflow-architecture.svg](docs/assets/ai-workflow-architecture.svg) 与可编辑 Draw.io 源文件 [ai-workflow-architecture.drawio](docs/assets/ai-workflow-architecture.drawio)。

---

## 二、工具链组合与闭环配置

| 环节 | 选用工具 | 落地方式与联动位置 |
| :--- | :--- | :--- |
| **需求与任务管理** | GitHub Issues + Milestones | 结构化契约模板 [.github/ISSUE_TEMPLATE/feature_contract.yml](.github/ISSUE_TEMPLATE/feature_contract.yml)，Issues `#1`–`#5` 与 PR `Closes #N` 自动联动 |
| **开发与 AI 协作** | VS Code + Git + GitHub + Antigravity | 全局契约 [prompt_contract.md](prompt_contract.md) 通过 [AGENTS.md](AGENTS.md) 与 [.cursorrules](.cursorrules) 自动生效 |
| **版本与 PR 门禁** | GitHub PR Template + Actions Commit Check | [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) 强制填写 AI 贡献占比；CI 自动校验 Conventional Commits |
| **测试与持续部署** | TypeScript + ESLint + Vitest + GitHub Actions + Pages | [.github/workflows/ci.yml](.github/workflows/ci.yml) 四重质量门禁与 [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) 自动发布 |
