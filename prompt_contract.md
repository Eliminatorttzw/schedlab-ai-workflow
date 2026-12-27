# Global AI Collaboration Contract (`prompt_contract.md`)

> 版本：`v2.1.0` · 适用仓库：`Eliminatorttzw/schedlab-ai-workflow`（**FolioMark** — 开发者 Markdown 简历即时排版与 ATS 规范体检工作台）
> 本文件是本项目的**全局可执行 AI 协作契约（Prompt as Contract）**，由根目录 `AGENTS.md` 与 `.cursorrules` 自动引导 AI 编程助手在每次架构设计、代码生成、单元测试编写与重构前加载并严格遵守。

---

## 1. 人机职责边界（Human vs. AI Boundary）

| 阶段 | 人类工程师职责（Decision & Gate） | AI 编程助手职责（Contract Execution） | 阶段契约与工程门禁 |
| :--- | :--- | :--- | :--- |
| **01 需求分析与契约化** | 定义实用产品目标、划定功能范围、拍板 Schema 与 Given-When-Then 验收标准 | 将自然语言拆解为结构化 Issue 契约，补全边界条件与安全不变量 | **Gate 1**：GitHub Issues + `prompt_contract.md` |
| **02 原型与设计** | 确定 Swiss Editorial 视觉方向、A4 打印级模板体系与交互信息优先级 | 输出线框原型 `wireframe.svg` 与双主题设计 Token 文档 `DESIGN.md` | **Gate 2**：`docs/prototype/{wireframe.svg,DESIGN.md}` |
| **03 核心开发实现** | 监督分层红线（`src/core/` 零 DOM 依赖、零 `dangerouslySetInnerHTML`），拦截过度设计 | 在 VS Code 中按契约实现纯 TS 解析/ATS/分享引擎与薄委托 React 工作台 | 特性分支小步提交（Conventional Commits） |
| **04 版本控制与协作** | 审阅 PR Diff、核查 AI 贡献占比估算表并执行最终 Merge 决策 | 规范编写 Commit、发起 `Closes #N` PR、透明声明 AI 贡献比例 | **Gate 3**：Pull Request Review + Milestones 联动 |
| **05 测试与质量保障** | 执行真机浏览器视觉、打印与 XSS 安全验收，复盘翻车案例并驱动契约升级 | 生成覆盖 Given-When-Then 的 Vitest 单测、修复 CI 失败与回归缺陷 | GitHub Actions 全绿 + GitHub Pages 自动上线 |

---

## 2. 强制架构分层契约（Architecture Boundaries）

1. **核心领域零污染原则（`src/core/**`）**
   - `src/core/` 下所有源码必须为**纯 TypeScript**，严禁导入 `react`、`react-dom`、`window`、`document`、`localStorage` 或任何浏览器 DOM API。
   - 所有 Markdown 解析、ATS 规范体检评分、模板配置与 URL 编解码逻辑必须具备**纯函数确定性**，确保 Vitest 在 Node 环境毫秒级 100% 可复现。
2. **UI 层薄委托与零 HTML 注入原则（`src/components/**` & `src/App.tsx`）**
   - React 组件严禁内嵌 Markdown 解析正则或 ATS 评分计算逻辑，必须统一调用 `src/core/parser.ts`、`src/core/ats.ts` 与 `src/core/share.ts`。
   - **安全渲染红线**：严禁使用 `dangerouslySetInnerHTML`、`innerHTML` 或第三方非受控 HTML 渲染器，所有行内富文本必须由纯 React 节点渲染 `InlineToken[]`，彻底根绝 XSS。
3. **极简与精准修改原则（Simplicity & Surgical Changes）**
   - 不引入未经需求论证的富文本重型依赖、多余状态库或死代码；依赖必须先核对 `package.json`，严禁编造不存在的库或 API。

---

## 3. 核心领域 Schema 契约（Executable Data Contract）

所有 `src/core/` 实现与 `tests/` 断言必须严格遵循以下 TypeScript 类型契约：

```ts
export type ResumeTemplateId = 'swiss-editorial' | 'classic-academic' | 'tech-compact';

export interface InlineToken {
  readonly kind: 'text' | 'strong' | 'code' | 'link';
  readonly text: string;
  readonly href?: string; // 协议白名单：仅允许 http: / https: / mailto:
}

export interface ResumeEntry {
  readonly title: string;
  readonly subtitle: string;
  readonly period: string;
  readonly bullets: readonly (readonly InlineToken[])[];
}

export interface ResumeSection {
  readonly heading: string;
  readonly entries: readonly ResumeEntry[];
  readonly paragraphs: readonly (readonly InlineToken[])[];
}

export interface ResumeDocument {
  readonly name: string;
  readonly headline: string;
  readonly contacts: readonly string[];
  readonly sections: readonly ResumeSection[];
  readonly wordCount: number;
  readonly bulletCount: number;
  readonly rawMarkdown: string;
}

export interface AtsCheckItem {
  readonly id: string;
  readonly label: string;
  readonly passed: boolean;
  readonly score: number;
  readonly maxScore: number;
  readonly detail: string;
}

export interface AtsAuditReport {
  readonly totalScore: number;            // 0..100
  readonly grade: 'S' | 'A' | 'B' | 'C';
  readonly checks: readonly AtsCheckItem[];
  readonly detectedKeywords: readonly string[];
  readonly quantifiedBulletRatio: number; // 0..1
  readonly suggestions: readonly string[];
}
```

---

## 4. 关键领域与工程不变式（Invariants & Anti-Hallucination Checklist）

AI 在生成或修改代码时，必须逐条核查以下不可违背的不变量：

1. **XSS 安全、括号平衡与清洗后语料不变式（v2.1.0 强化）**：
   - `parseResumeMarkdown` 解析链接 `[text](url)` 时必须支持单层平衡括号（如 Wikipedia URL 或 `javascript:alert(1)`）防尾括号泄漏，仅允许 `https://`、`http://` 与 `mailto:` 协议；任何 `javascript:`、`data:` 或 `vbscript:` 链接必须降级为普通纯文本 `kind: 'text'`，绝不保留 `href`。
   - 原始 HTML 标签（如 `<script>`、`<img onerror=...>`）必须按纯文本字面量保留，不得被解释执行。
   - **安全清洗与业务分析同源约束（v2.1.0 新增）**：`auditResume` 提取技术栈关键词时，严禁直接扫描未经清洗的 `doc.rawMarkdown`，必须仅扫描经解析器净化后的 AST 可见文本树，防止被拦截的 `javascript:` 恶意协议被误计入 `JavaScript` 技术技能。
2. **结构化解析确定性与退化容错不变式**：
   - 面对空字符串、纯空白或无 `#` 标题的任意输入，`parseResumeMarkdown` 必须优雅返回合法 `ResumeDocument`（默认占位姓名、空分节数组、`wordCount === 0`），禁止抛出异常。
   - `### 主标题 | 副标题 | 时间区间` 严格按 `|` 拆分并修剪空白；缺省段优雅补空串。
3. **ATS 体检打分单调与有界不变式**：
   - `auditResume(doc)` 必须满足：`0 <= totalScore <= 100`、`totalScore === Σ check.score`、`Σ check.maxScore === 100`。
   - 具备完整联系方式、量化数字指标（百分比/倍数/耗时/吞吐量等）、强行动动词、核心 3 大分节与健康一页字数（320–950 有效词/字）的完整简历，得分须显著高于空洞无数据的简历。
4. **URL 分享编解码信任边界（`#resume=...`）**：
   - `decodeResumeShare(encoded)` 属于外部不可信输入边界：必须校验版本前缀（`v1.`）、模板 ID 合法性、UTF-8 解码完整性与长度上限（`<= 12000` 字符）；任意截断、篡改或超长输入一律安全返回 `null`，严禁抛未捕获异常。
5. **A4 纯净打印导出契约（`@media print`）**：
   - 打印模式下必须隐藏顶部导航、左侧 Markdown 编辑器与右侧/底部 ATS 体检面板，将 A4 简历纸面置为无边框、纯白底色、高对比黑字输出，确保浏览器“另存为 PDF”所见即所得。
6. **Swiss Editorial 视觉与无障碍基线**：
   - 使用 Tailwind CSS v4 时必须在 `src/index.css` 顶层显式声明 `@custom-variant dark (&:where(.dark, .dark *));`。
   - 交互图标统一使用 `lucide-react`，禁止用 Emoji 替代功能图标；所有分数、字数与百分比应用 `tabular-nums`。
   - **独立反色语义 Token 契约**：严禁将固定深色容器变量 `--surface-dark` 复用于需随明暗主题翻转的选中态按钮，必须使用独立 `--surface-inverse` / `--ink-inverse`，且移除全局主题切换时产生闪烁滞后的按钮 `transition-colors`。

---

## 5. Git、测试与 PR 协作协议

1. **小步规范提交（Conventional Commits）**：
   - 所有 Commit 与 PR 标题必须通过 CI 正则校验：`^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: .+`
2. **先测试、后合入（CI Quality Gate）**：
   - 任何涉及 `src/core/` 的变更必须同步补充或更新 `tests/*.test.ts`，推送前本地通过 `npm run check`（`typecheck` + `lint` + `vitest` + `vite build`）。
3. **PR 透明化声明**：
   - 所有特性分支 PR 必须关联对应 Issue（`Closes #<n>`），并在 PR 正文填写 **AI 贡献比例估算表** 与人工验证项。

---

## 6. 契约演进日志（Contract Changelog）

| 版本 | 日期 | 关联 Issue / PR | 变更说明（上下文工程演进） |
| :--- | :--- | :--- | :--- |
| `v1.0.0` | 2026-12-21 | Issue #1 / PR #6 | 初始化五阶段 AI 原生工作流架构、全局契约、CI 正则校验与 Pages 部署流水线 |
| `v1.1.0` | 2026-12-21 | Issue #3 / PR #8 | 真机巡检沉淀独立反色 Token（`--surface-inverse`/`--ink-inverse`）与回归单测守卫 |
| `v2.0.0` | 2026-12-27 | Issue #12 / PR #16 | 将任务三验证载体升级为实际落地应用 **FolioMark（Markdown 简历即时排版与 ATS 体检工作台）**，重构领域 Schema 并确立 XSS 白名单、ATS 评分有界、A4 纯净打印与 URL 容错 6 项不变量 |
| `v2.1.0` | 2026-12-27 | Issue #14 / PR #18 | 真机 XSS 与排版巡检捕获三项真实缺陷：Markdown 链接正则在 `javascript:alert(1)` 嵌套括号处泄漏尾 `)`、ATS 扫描原始 `rawMarkdown` 将被拦截的恶意协议误计为 `JavaScript` 技能词、以及联系方式换行出现孤立前置 `|`；修复解析与清洗同源逻辑、重构联系胶囊与 `+N` 关键词溢出徽章，升级契约并补回归单测 |
