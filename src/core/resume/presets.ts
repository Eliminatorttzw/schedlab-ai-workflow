import type { ResumePreset } from './types';

export const RESUME_PRESETS: readonly ResumePreset[] = [
  {
    id: 'frontend-intern',
    label: '前端 / 全栈实习',
    badge: 'SWE',
    template: 'swiss-editorial',
    markdown: `# 林知远
> 软件工程大三本科生 · 前端工程与 AI 工具链实习求职
linzhiyuan@example.edu.cn | 138-0013-8000 | github.com/Eliminatorttzw | 武汉 · 可实习 6 个月

## 教育背景
### 华中科技大学（模拟样例） | 软件工程 · 本科 | 2024.09 - 2028.06
- **学业表现**：加权成绩 **91.4 / 100**（专业前 **8%**），主修现代软件工程、操作系统、数据结构与计算机网络。
- **荣誉奖项**：校级特等奖学金、全国大学生软件创新大赛省级一等奖。

## 项目经历
### FolioMark Markdown 简历排版与 ATS 体检工作台 | 核心开发者 | 2026.10 - 2026.12
- 设计 **纯 TypeScript 领域内核**（零 DOM 依赖），实现 Markdown 语义解析器与 6 维度 **ATS 简历规范体检引擎**，核心语句覆盖率达 **95%+**。
- 落地严格 XSS 协议白名单与纯 React Token 渲染方案，彻底替代 \`dangerouslySetInnerHTML\`，通过 **20+ 项** Vitest 边界与安全回归单测。
- 搭建 \`GitHub Actions\` 双流水线（Conventional Commits 正则门禁 + 自动构建发布 GitHub Pages），将版本回归验收耗时降低 **60%**。

### 校园二手书与实验器材交易小程序 | 前端与接口负责人 | 2026.03 - 2026.07
- 主导基于 \`React\`、\`TypeScript\` 与 \`Tailwind CSS\` 的检索筛选与即时聊天模块开发，累计服务校内 **1,800+** 活跃学生用户。
- 优化首屏分包加载与图片懒加载策略，将弱网环境下首屏可交互时间（TTI）从 **2.8s** 降低至 **1.1s**（提速 **60.7%**）。

## 专业技能
- **前端工程**：熟练掌握 \`TypeScript\`、\`JavaScript\`、\`React\`、\`Tailwind CSS\`、\`Vite\`，具备无障碍双主题与 \`@media print\` 精确排版实践。
- **工程质量与工具链**：熟练运用 \`Git\`、\`GitHub Actions\`、\`Vitest\`、\`ESLint\` 与 **Prompt as Contract** AI 原生协作流；熟悉 \`Node.js\`、\`SQL\` 与 \`Linux\` 基础运维。`,
  },
  {
    id: 'backend-ai',
    label: '后端 / AI 工程',
    badge: 'AI/BE',
    template: 'tech-compact',
    markdown: `# 陈明轩
> 计算机科学与技术本科 · 后端开发 / AI Agent 工程实习
chenmingxuan@example.com | 139-2026-6688 | github.com/chenmx-dev | 上海 / 深圳

## 教育背景
### 南京大学（模拟样例） | 计算机科学与技术 · 本科 | 2024.09 - 2028.06
- **GPA**：**3.82 / 4.0**（专业排名 **12 / 145**），英语 CET-6 **612 分**。

## 实习与项目经历
### 分布式文档 RAG 问答与评测服务 | 后端研发实习生 | 2026.07 - 2026.09
- 重构基于 \`Python\` 与 \`Go\` 的混合检索管道（BM25 + 向量召回 + Rerank），将 50 万份技术文档的 Top-5 召回准确率提升 **18.4%**。
- 引入 \`Redis\` 语义缓存与异步批处理队列，在 **200 QPS** 并发压测下将 P99 响应延迟由 **1,450ms** 降至 **380ms**。
- 编写 \`PyTest\` 自动化回归集并接入 \`GitHub Actions\` CI/CD 与 \`Docker\` 镜像构建，实现每周 3 次零回滚发布。

### 轻量级容器任务调度网关 | 独立开发者 | 2026.01 - 2026.05
- 使用 \`Go\`、\`PostgreSQL\` 与 \`Linux\` cgroups 实现多租户任务队列，支持优先级抢占与老化防饥饿，单机吞吐达 **1,200 TPS**。
- 落地结构化日志、链路追踪与异常熔断机制，故障自动恢复耗时低于 **3s**。

## 专业技能
- **编程语言与后端**：熟练使用 \`Go\`、\`Python\`、\`Java\`、\`C++\`，熟悉高并发网络编程与微服务架构。
- **存储与基础设施**：熟悉 \`SQL\`（MySQL/PostgreSQL）、\`Redis\`、\`Docker\`、\`Linux\`、\`Git\` 与 \`LLM/Agent\` 评测调优。`,
  },
  {
    id: 'academic-grad',
    label: '保研 / 科研简历',
    badge: 'GRAD',
    template: 'classic-academic',
    markdown: `# 苏清晏
> 软件工程本科三年级 · 推免保研 / 智能软件工程方向（SE4AI）
suqingyan@university.edu.cn | 136-8899-2026 | github.com/suqingyan-lab | 北京

## 教育背景
### 复旦大学（模拟样例） | 软件工程 · 本科 | 2024.09 - 2028.06
- **成绩排名**：GPA **3.91 / 4.0**，专业排名 **3 / 118**（前 **2.5%**）；CET-6 **635 分**，托福 **104 分**。
- **核心课程**：软件工程（98）、编译原理（96）、操作系统（95）、机器学习（94）。

## 科研与论文经历
### 契约驱动的 LLM 代码生成幻觉抑制研究 | 本科生科研助手 | 2026.04 - 2026.12
- 主导设计 **Prompt as Contract** 分层校验基准集，覆盖 **120 项** 真实前端与算法边界场景，将模型首轮代码通过率提升 **27.5%**。
- 基于 \`Python\`、\`TypeScript\` 与 \`PyTorch\` 构建自动化 AST 约束检测脚本，减少 **43%** 跨版本 API 幻觉错误，相关论文在投 CCF-B 会议（二作）。

### 开源静态分析插件增量检测优化 | 课程研究项目 | 2025.10 - 2026.02
- 实现基于依赖图的增量类型检查与单元测试挑选机制，在 **50,000+** 行代码库上将 CI 平均执行时长缩短 **52%**。

## 竞赛荣誉与技能
- **主要荣誉**：国家奖学金（2025）、ACM-ICPC 区域赛银奖、CCF CSP 认证 **390 分**（前 **1.5%**）。
- **研究工具**：熟练掌握 \`Python\`、\`TypeScript\`、\`C++\`、\`PyTorch\`、\`Git\`、\`Linux\` 与 \`GitHub Actions\` 自动化实验复现。`,
  },
];

export function getPresetById(id: string): ResumePreset {
  return RESUME_PRESETS.find((p) => p.id === id) ?? RESUME_PRESETS[0]!;
}
