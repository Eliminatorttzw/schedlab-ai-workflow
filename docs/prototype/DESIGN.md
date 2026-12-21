# SchedLab UI Prototype & Visual Design Specification (`DESIGN.md`)

> 对应阶段：**Stage 02 原型与设计（Human Gate 2）**
> 视觉设计语言：**Swiss Editorial 工业编辑风（源自 `lando-editorial-ui` 设计体系）**
> 线框原型参考：[wireframe.svg](./wireframe.svg)

---

## 1. 视觉世界观与工业编辑风定位

不同于常规卡片堆砌的 SaaS 仪表盘，**SchedLab** 借鉴瑞士平面设计与赛车遥测仪（Telemetry Oscilloscope）的视觉语言，将 CPU 进程调度器的时间轴推演呈现为一台高对比、零冗余阴影的精密工业仪器：

1. **纸感浅底与深碳锚点交替**：
   - 避免刺眼的纯白 `#FFFFFF`，默认采用 **`swiss-vermilion`** 预设：新闻暖纸 `#FAF3E1` / 暖骨白 `#EFE8DD` × 印刷碳黑 `#222222` × 国际朱红 `#FF6D1F`。
   - 支持一键切换 **`cyber-cyan`** 科技配色：冷瓷白 `#F7FAFC` / 淡灰蓝 `#E9EFF3` × 午夜蓝 `#0B132B` × 电光冰青 `#5BC0BE`。
   - 支持浅纸（Light Paper）与深碳（Dark Editorial，`<html class="dark">`）双主题模式，深色模式下自动切换深碳/午夜蓝画布与高对比浅墨。
2. **地形等高线暗纹（Topographic Backdrop）**：
   - 底层画布铺设极低透明度的内联 SVG 地形等高线（浅色底 `opacity: 0.06`，深色底自动反色 `opacity: 0.055`），串联顶部导航与工作台。
3. **扁平零廉价阴影原则**：
   - 全站摒弃模糊大投影，层级完全依赖色块明暗反差、`1px–1.5px` 极细工业描边、SVG 斜角切口卡（Chamfered Notch Card）以及强调色焦点描边建立。

---

## 2. 排版与字阶系统

- **双字体同行戏剧混排（Display Mixed-Font）**：
  - 品牌字标与区块主标题采用 **高对比杂志衬线（`Instrument Serif`） × 紧缩粗黑无衬线（`Barlow Condensed` 700/800）** 同行混排，例如 `SCHED`（斜体衬线）+ `LAB`（紧缩粗黑无衬线）。
  - 英文眉标（Eyebrow）采用 `IBM Plex Mono` `10px–11px` 全大写、宽字距 `0.12em`。
- **数据与正文排版**：
  - 正文与中文界面：`Inter`, `"PingFang SC"`, `"Microsoft YaHei"`, `system-ui, sans-serif`。
  - 所有甘特图刻度、等待/周转/响应时间、CPU 利用率、上下文切换数与表格数值：强制使用 `IBM Plex Mono` + `font-variant-numeric: tabular-nums`。

---

## 3. 核心交互与组件结构

1. **顶部悬浮双态导航栏（`HeaderBar`）**
   - 左侧：双字体品牌字标 + `CPU TELEMETRY · AI-NATIVE SE` 眉标。
   - 中央：模式切换器（**单策略实验** / **双策略同屏对比**）。
   - 右侧：配色切换（`Swiss Vermilion` / `Cyber Cyan`）、浅/深双主题切换、复制 `#workload=...` 分享链接按钮（垂直滚字微交互 `.ln-btn`）。
2. **策略与工作负载控制甲板（`ControlDeck`）**
   - 调度策略选项卡：`FCFS` / `SJF` / `SRTF` / `RR` / `Priority`。
   - 动态条件参数条：选中 `RR` 时显示 `Quantum` 滑块（1–8）；选中 `Priority` 时显示 `抢占开关` 与 `Aging 老化周期` 控制。
   - 经典操作系统场景预设一键载入：`护航效应 (Convoy)`、`饥饿陷阱 (Starvation)`、`短突发混合 (Mixed)`、`随机种子 (Seeded)`。
3. **实时甘特图示波器（`GanttOscilloscope`）**
   - 按 `makespan` 等比例渲染每个 `TimelineSlice`（标注进程 ID、起止刻度与抢占切口标记），空闲片采用斜线工业底纹标示 `IDLE`。
   - 顶部悬浮红色/冰青色 **Playhead 扫描线**，同步高亮当前 `currentTick` 正在执行的进程与实时 **Ready Queue（就绪队列）**、**Completed（已完成）** 胶囊。
   - 底部精密回放控制条：播放/暂停（`Space`）、步退（`←`）、步进（`→`）、重置、回放速度切换与时间轴拖动滑块。
4. **SVG 切角核心指标卡组（`NotchMetricsGrid`）**
   - 6 项关键 KPI（平均等待时间、平均周转时间、平均响应时间、CPU 利用率、上下文切换、Jain 公平指数），采用 `vector-effect="non-scaling-stroke"` SVG 切角边框，右下角切口内嵌单位与状态标签。
5. **可编辑进程工作负载表（`WorkloadTable`）**
   - 行内编辑每个进程的 `Arrival`、`Burst`、`Priority`，支持一键新增/删除进程，右侧同步显示该进程的 `Completion / Turnaround / Waiting / Response` 实测值。

---

## 4. 无障碍与交付自检基线

- 顶层 `src/index.css` 声明 `@custom-variant dark (&:where(.dark, .dark *));`。
- 浅色暖纸、深色碳黑与 `cyber-cyan` 配色下，主文本、徽章及主 CTA 按钮对比度均 ≥ WCAG AA（4.5:1）。
- 原生 `<select>` / `<input>` 在深色模式下使用明确背景与前景色，避免系统默认白底隐身。
- 所有动画遵循 `@media (prefers-reduced-motion: reduce)` 降级。
