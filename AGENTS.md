# AI Agent Entrypoint (`AGENTS.md`)

本仓库采用 **契约驱动的 AI 原生软件工程工作流（Prompt as Contract）**，验证项目为实际落地的 **FolioMark（Markdown 简历即时排版与 ATS 规范体检工作台）**。任何 AI 编程助手在修改代码、编写测试或提交 Commit 前，必须完整阅读并遵守：

1. 全局契约：[prompt_contract.md](./prompt_contract.md)（`v2.0.0`：人机边界、架构分层红线、核心 TypeScript Schema 与 6 项安全/ATS/打印不变量）。
2. 设计规范：[docs/prototype/DESIGN.md](./docs/prototype/DESIGN.md)（Swiss Editorial 工业编辑风双主题工作台与 3 套打印级 A4 简历模板规范）。

## 快速红线清单
- **Think Before Coding**：动手前先核对 Issue 中的 Schema 与 Given-When-Then，不假设未声明的需求。
- **Core Isolation**：`src/core/**` 严禁引入 `react`、`window`、`document`、`localStorage` 或任何 DOM API。
- **Zero XSS Injection**：严禁使用 `dangerouslySetInnerHTML`，行内富文本必须通过纯 React 节点渲染 `InlineToken[]`。
- **Verification Gate**：每次提交前必须跑通 `npm run check`（`tsc --noEmit` + `eslint` + `vitest run` + `vite build`）。
- **Conventional Commits**：所有 Commit 与 PR 标题必须遵循 Conventional Commits，并关联对应 Issue（`Closes #N`）。
