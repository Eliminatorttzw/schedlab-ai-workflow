# Global AI Collaboration Contract (`prompt_contract.md`)

> 版本：`v1.1.0` · 适用仓库：`Eliminatorttzw/schedlab-ai-workflow`（SchedLab）
> 本文件是本项目的**全局可执行 AI 协作契约（Prompt as Contract）**，由根目录 `AGENTS.md` 与 `.cursorrules` 自动引导 AI 编程助手在每次架构讨论、代码生成、单元测试编写与重构前加载并严格遵守。

---

## 1. 人机职责边界（Human vs. AI Boundary）

| 阶段 | 人类工程师职责（Decision & Gate） | AI 编程助手职责（Contract Execution） | 阶段契约与工程门禁 |
| :--- | :--- | :--- | :--- |
| **01 需求分析与契约化** | 定义业务目标、划定功能范围、拍板 Schema 与 Given-When-Then 验收标准 | 将自然语言拆解为结构化 Issue 契约，补全边界条件与数学不变量 | **Gate 1**：GitHub Issues（`#1`–`#5`）+ `prompt_contract.md` |
| **02 原型与设计** | 确定 Swiss Editorial 视觉方向、配色体系与交互信息优先级 | 输出线框原型 `wireframe.svg` 与双主题设计 Token 文档 `DESIGN.md` | **Gate 2**：`docs/prototype/{wireframe.svg,DESIGN.md}` |
| **03 核心开发实现** | 监督分层红线（`src/core/` 零 DOM 依赖），拦截过度设计与需求漂移 | 在 VS Code 中按契约实现纯 TS 调度引擎与薄委托 React 交互层 | 特性分支小步提交（Conventional Commits） |
| **04 版本控制与协作** | 审阅 PR Diff、核查 AI 贡献占比表并做出最终 Merge 决策 | 规范编写 Commit、发起 `Closes #N` PR、透明声明 AI 贡献比例 | **Gate 3**：Pull Request Review + Milestones 联动 |
| **05 测试与质量保障** | 执行真机浏览器视觉与交互验收，复盘翻车案例并驱动契约升级 | 生成覆盖 Given-When-Then 的 Vitest 单测、修复 CI 失败与回归缺陷 | GitHub Actions 全绿 + GitHub Pages 自动上线 |

---

## 2. 强制架构分层契约（Architecture Boundaries）

1. **调度引擎零污染原则（`src/core/**`）**
   - `src/core/` 下所有源码必须为**纯 TypeScript**，严禁导入 `react`、`react-dom`、`window`、`document`、`localStorage` 或任何浏览器 DOM API。
   - 所有调度算法、指标计算、工作负载校验与随机场景生成必须具备**输入确定性**（随机生成强制接受可选 `seed` 参数），确保 Vitest 在 Node 环境毫秒级 100% 可复现。
2. **UI 层薄委托原则（`src/components/**` & `src/App.tsx`）**
   - React 组件严禁内嵌任何调度状态机、抢占判断或时间片轮转循环，必须统一调用 `src/core/algorithms/index.ts` 导出的 `runSimulation()` 与 `src/core/compare.ts`。
   - 双策略竞速模式（Race Mode）下两侧调度器必须共享同一份 `ProcessSpec[]` 单一事实来源，禁止复制两套独立可编辑工作负载。
3. **极简与精准修改原则（Simplicity & Surgical Changes）**
   - 严禁引入未经需求论证的状态管理库、抽象工厂或死代码；依赖必须先核对 `package.json`，严禁编造不存在的库或 API。
   - 每次改动只触碰与当前 Issue 直接相关的文件与代码行，提交前清理自己引入的孤立 import 与未用变量。

---

## 3. 核心领域 Schema 契约（Executable Data Contract）

所有 `src/core/` 实现与 `tests/` 断言必须严格遵循以下 TypeScript 类型契约：

```ts
export type SchedulerAlgorithmId = 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'priority';

export interface ProcessSpec {
  readonly id: string;           // "P1".."P12"
  readonly name: string;         // 简洁任务名
  readonly arrivalTime: number;  // 整数 >= 0，最大 100
  readonly burstTime: number;    // 整数 >= 1，最大 50
  readonly priority: number;     // 整数 1..10（数值越小优先级越高）
  readonly colorToken: string;   // 语义色板索引
}

export interface SchedulerOptions {
  readonly algorithm: SchedulerAlgorithmId;
  readonly quantum?: number;         // RR 时间片（1..20，默认 2）
  readonly preemptive?: boolean;     // Priority 抢占开关（默认 true）
  readonly agingInterval?: number;   // Priority 老化周期（0 表示关闭；>=1 表示每等待 N tick 有效优先级 -1 至最低 1）
}

export interface TimelineSlice {
  readonly processId: string | null; // null 表示 CPU IDLE
  readonly start: number;
  readonly end: number;
  readonly preempted: boolean;
}

export interface ProcessMetrics {
  readonly processId: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly priority: number;
  readonly firstStartTime: number;
  readonly completionTime: number;
  readonly turnaroundTime: number;
  readonly waitingTime: number;
  readonly responseTime: number;
}

export interface TickSnapshot {
  readonly tick: number;
  readonly runningProcessId: string | null;
  readonly readyQueueIds: readonly string[];
  readonly completedIds: readonly string[];
  readonly effectivePriorities: Readonly<Record<string, number>>;
}

export interface SimulationResult {
  readonly options: Required<SchedulerOptions>;
  readonly timeline: readonly TimelineSlice[];
  readonly snapshots: readonly TickSnapshot[];
  readonly processMetrics: readonly ProcessMetrics[];
  readonly makespan: number;
  readonly totalBurstTime: number;
  readonly idleTime: number;
  readonly cpuUtilization: number;
  readonly throughput: number;
  readonly avgWaitingTime: number;
  readonly avgTurnaroundTime: number;
  readonly avgResponseTime: number;
  readonly contextSwitches: number;
  readonly fairnessIndex: number;
  readonly starvationDetected: boolean;
  readonly computeMs: number;
}
```

---

## 4. 关键调度与工程不变式（Invariants & Anti-Hallucination Checklist）

AI 在生成或修改代码时，必须逐条核查以下不可违背的不变量：

1. **时间轴守恒与非负不变式**：
   - `timeline` 切片严格按时间顺序无缝拼接：首切片 `start === 0`，相邻切片 `prev.end === next.start`，末切片 `end === makespan`。
   - 所有非空闲切片（`processId !== null`）的时长之和严格等于全部进程 `burstTime` 之和；任意切片不会在对应进程 `arrivalTime` 之前出现。
   - 每个进程满足：`turnaroundTime === completionTime - arrivalTime`、`waitingTime === turnaroundTime - burstTime >= 0`、`responseTime === firstStartTime - arrivalTime >= 0`。
2. **Tie-Breaking 确定性规则**：
   - 当多个就绪进程在主要排序键（剩余时间、优先级或到达时间）完全相同时，按 `arrivalTime` 升序，再按 `id` 字典序破平，确保所有算法输出 100% 确定。
3. **时间片轮转（Round-Robin）与抢占不变式**：
   - `rr` 算法下，只要就绪队列中存在其他进程，当前进程单次连续占有 CPU 的长度绝不超过 `quantum`；若在某 tick 结束时有新进程到达与时间片耗尽同时发生，新到达进程先进入就绪队尾，时间片耗尽进程随后重新入队。
4. **Priority + Aging 老化防饥饿不变式**：
   - 当 `agingInterval > 0` 时，处于就绪队列中等待的进程每累计等待满 `agingInterval` 个 tick，其有效优先级数值减 1（最低降至 `1`）；一旦获得 CPU 执行或再次回到就绪态，按累计等待时长动态计算有效优先级，确保低优先级作业在有界时间内获得执行。
   - 当同一进程等待时长超过 `totalBurstTime * 0.75` 且高于 `12` tick 时，标记 `starvationDetected = true` 提示潜在饥饿风险。
5. **URL 工作负载编解码信任边界**：
   - `decodeWorkload(encoded)` 属于外部不可信输入边界：必须校验进程数量（`1 <= N <= 12`）、ID 唯一性、`arrivalTime`（`0..100`）、`burstTime`（`1..50`）、`priority`（`1..10`）与算法参数合法性；任意损坏、截断或恶意输入必须返回 `null`，严禁抛出未捕获异常。
6. **Swiss Editorial 视觉与无障碍基线**：
   - 使用 Tailwind CSS v4 时必须在 `src/index.css` 顶层显式声明 `@custom-variant dark (&:where(.dark, .dark *));`。
   - 交互图标统一使用 `lucide-react`，禁止用 Emoji 替代功能图标；所有时间、等待指标、利用率与表内数字均应用 `tabular-nums` 等宽右对齐。
   - 浅色暖纸与深色碳黑/午夜蓝双主题下，正文与主 CTA 按钮对比度均须满足 WCAG ≥ 4.5:1。
   - **反色控件独立语义 Token 契约（v1.1.0 新增）**：禁止将固定深色示波器容器变量 `--surface-dark` 复用于选中态按钮或 `+ ADD PROCESS` 等需随明暗主题翻转的高对比控件；必须使用独立语义变量 `--surface-inverse` / `--ink-inverse`，确保深色模式下选中态依然具备高对比度。
   - **未来甘特切片零整块透明衰减契约（v1.1.0 新增）**：未执行时间片严禁对包含文字的 `<button>` 容器直接施加低 `opacity`（如 `opacity: 0.24`），应改用深底 + 顶边彩色进度条 + 高对比浅色文字，确保任意 Tick 下均清晰可读；且调整策略参数时须保留当前观测 Tick（仅在超出新 `makespan` 时钳位）。

---

## 5. Git、测试与 PR 协作协议

1. **小步规范提交（Conventional Commits）**：
   - 所有 Commit 标题与 PR 标题必须匹配正则：`^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: .+`
   - 严禁将多个不相关模块打包为单个巨型 Commit。
2. **先测试、后合入（CI Quality Gate）**：
   - 任何涉及 `src/core/` 的变更必须同步补充或更新 `tests/*.test.ts`。
   - 推送前必须在本地执行 `npm run check`（`typecheck` + `lint` + `vitest` + `vite build`）。
3. **PR 透明化声明**：
   - 所有特性分支 PR 必须通过 `Closes #<n>` 关联对应契约 Issue，并在 PR 正文中如实填写 **AI 贡献比例估算表** 与人工验证项。

---

## 6. 契约演进日志（Contract Changelog）

| 版本 | 日期 | 关联 Issue / PR / Commit | 变更说明（上下文工程演进） |
| :--- | :--- | :--- | :--- |
| `v1.0.0` | 2026-12-21 | Issue #1 / `chore/workflow-and-ci` | 初始化全局 AI 协作契约、五阶段人机边界、SchedLab 核心 TypeScript Schema 与 6 项调度/工程不变量 |
| `v1.1.0` | 2026-12-21 | Issue #3 / `feat/schedlab-ui` | 真机浏览器巡检捕获深色模式 `--surface-dark` 语义混用导致选中预设对比度塌陷、未来甘特切片整块 `opacity: 0.24` 变灰以及调整 Aging 时游标强行跳回末尾 3 项偏差；引入 `--surface-inverse`/`--ink-inverse` 独立 Token、重构未来切片高亮样式并将两条约束固化入契约与回归单测 |
