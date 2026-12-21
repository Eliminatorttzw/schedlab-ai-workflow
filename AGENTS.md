# AI Agent Entrypoint (`AGENTS.md`)

本仓库采用 **契约驱动的 AI 原生软件工程工作流（Prompt as Contract）**。任何 AI 编程助手在修改代码、编写测试或提交 Commit 前，必须完整阅读并遵守：

1. 全局契约：[prompt_contract.md](./prompt_contract.md)（人机职责边界、架构分层红线、核心 TypeScript Schema 与 6 项不变量）。
2. 设计规范：[docs/prototype/DESIGN.md](./docs/prototype/DESIGN.md)（Swiss Editorial 工业编辑风双主题与双配色体系）。

## 快速红线清单
- **Think Before Coding**：动手前先核对 Issue 中的 Schema 与 Given-When-Then，不假设未声明的需求。
- **Simplicity & Surgical Changes**：最小化满足需求的实现，只改动必要文件，不顺手重构无关代码。
- **Core Isolation**：`src/core/**` 严禁引入 `react`、`window`、`document` 或任何 DOM API。
- **Verification Gate**：每次提交前必须跑通 `npm run check`（`tsc --noEmit` + `eslint` + `vitest run` + `vite build`）。
- **Conventional Commits**：所有 Commit 与 PR 标题必须遵循 Conventional Commits，并关联对应 Issue（`Closes #N`）。
