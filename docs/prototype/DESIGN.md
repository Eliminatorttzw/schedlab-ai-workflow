# FolioMark UI Prototype & Visual Design Specification (`DESIGN.md`)

> 对应阶段：**Stage 02 原型与设计（Human Gate 2）**
> 视觉设计语言：**Swiss Editorial 工业编辑风（源自 `lando-editorial-ui` 设计体系）**
> 线框原型参考：[wireframe.svg](./wireframe.svg)

---

## 1. 产品定位与视觉世界观

**FolioMark** 是一款面向计算机专业学生与软件工程师的**实际落地型 Markdown 简历即时排版与 ATS 规范体检工作台**。界面分为两大视觉层次：

1. **工作台外壳（Swiss Editorial 双配色 & 双主题）**：
   - 默认 **`swiss-vermilion`**：新闻暖纸 `#FAF3E1` / 骨白 `#EFE8DD` × 印刷碳黑 `#222222` × 国际朱红 `#FF6D1F`，铺设极低透明度地形等高线 SVG 暗纹。
   - 支持一键切换 **`cyber-cyan`** 科技配色（冷瓷白 × 午夜蓝 `#0B132B` × 电光冰青 `#5BC0BE`）与深色工作台模式（`<html class="dark">`）。
   - 全站摒弃廉价模糊阴影，使用 `1px–1.5px` 极细工业线条、SVG 斜角切口卡（Chamfered Notch Card）与垂直滚字主按钮（`.ln-btn`）。
2. **A4 实时简历纸面（Print-True Paper Canvas）**：
   - 无论工作台处于浅色还是深色模式，右侧 A4 简历预览纸面始终保持真实纸质印刷对比度（纯白纸面 `#FFFFFF` + 高对比黑墨 + 模板点缀色），保证浏览器 **导出 / 打印 PDF（`@media print`）100% 所见即所得**。

---

## 2. 3 套实用级简历排版模板

| 模板 ID | 风格名称 | 适用场景 | 排版特征 |
| :--- | :--- | :--- | :--- |
| **`swiss-editorial`** | 瑞士编辑风 | 前端 / 产品工程 / 设计技术岗 | 顶部左对齐粗黑大姓名 + 细分割线 + 朱红/靛蓝分节眉标 + 宽松行距呼吸感 |
| **`classic-academic`** | 经典学术保研风 | 保研夏令营 / 研究生申请 / 传统大厂 | 居中衬线体姓名 + 经典双横线表头 + 正式严谨学术层级 |
| **`tech-compact`** | 极客高密度一页版 | 后端 / AI 工程 / 多项目实习简历 | 紧凑单页信息密度、左栏式紧凑眉标、代码风格技术标签胶囊 |

---

## 3. 核心交互工作流

1. **顶部工具栏（`HeaderBar`）**：`FOLIO`（斜体衬线）+ `MARK`（粗黑紧缩无衬线）字标、3 套模板切换、配色与暗色主题切换、下载 `.md`、复制 `#resume=...` 分享链接、主 CTA **导出 A4 PDF**。
2. **左侧 Markdown 编辑器（`MarkdownEditorPane`）**：一键切换 3 套真实中文求职/保研简历预设、快捷语法插入条（插入项目经历/量化指标/加粗/代码标签/分节）、实时字数统计、自动保存 `localStorage`。
3. **右侧实时 A4 预览纸面（`ResumePreviewPaper`）**：纯 React 安全渲染 `ResumeDocument` 与 `InlineToken[]`（零 `dangerouslySetInnerHTML`），即时反映每一次按键与模板切换。
4. **ATS 简历规范体检仪表盘（`AtsAuditPanel`）**：SVG 切角总分卡（0–100 + S/A/B/C 等级）、6 项规范体检细则、自动提取的技术栈关键词胶囊、量化 bullet 占比进度条与逐条可执行修改建议。
