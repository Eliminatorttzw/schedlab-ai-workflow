import { Code2, FileText, Plus, RotateCcw, Save } from 'lucide-react';
import { RESUME_PRESETS } from '../core/resume/presets';

interface MarkdownEditorPaneProps {
  markdown: string;
  onChange: (next: string) => void;
  activePresetId: string | null;
  onSelectPreset: (presetId: string) => void;
  onResetCurrent: () => void;
  lastSavedText: string;
}

const SNIPPETS = [
  {
    label: '+ 项目经历',
    content:
      '\n### 新项目名称 | 核心角色 | 2026.06 - 2026.12\n- 主导设计 **核心模块**，使用 `TypeScript` 将处理耗时降低 **35%**。\n',
  },
  {
    label: '+ 量化要点',
    content: '\n- 优化核心查询链路，在 **1,000+ QPS** 场景下将 P99 延迟从 **320ms** 降至 **95ms**。\n',
  },
  {
    label: '+ 技术分节',
    content: '\n## 开源与荣誉\n- **开源贡献**：向主流工具库提交 **3 项** 合并 PR，涵盖单元测试与文档完善。\n',
  },
] as const;

export function MarkdownEditorPane({
  markdown,
  onChange,
  activePresetId,
  onSelectPreset,
  onResetCurrent,
  lastSavedText,
}: MarkdownEditorPaneProps) {
  const handleAppendSnippet = (snippet: string) => {
    onChange(`${markdown.trimEnd()}\n${snippet.trimStart()}`);
  };

  return (
    <section
      className="no-print flex flex-col border"
      style={{
        backgroundColor: 'var(--surface-dark)',
        color: 'var(--ink-light)',
        borderColor: 'var(--border-strong)',
      }}
    >
      {/* Top Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
        style={{ borderColor: 'var(--border-on-dark)' }}
      >
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4" style={{ color: 'var(--color-accent-off)' }} />
          <span
            className="font-mono-num text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--color-accent-off)' }}
          >
            02 · MARKDOWN SOURCE EDITOR
          </span>
        </div>

        <span
          className="font-mono-num flex items-center gap-1.5 text-[10px]"
          style={{ color: 'var(--ink-light-muted)' }}
        >
          <Save className="h-3 w-3" />
          {lastSavedText}
        </span>
      </div>

      {/* Presets Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          backgroundColor: 'var(--surface-obsidian)',
          borderColor: 'var(--border-on-dark)',
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="font-mono-num mr-1 text-[10px] font-semibold tracking-[0.12em] uppercase"
            style={{ color: 'var(--ink-light-muted)' }}
          >
            PRESETS
          </span>
          {RESUME_PRESETS.map((preset) => {
            const selected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className="cursor-pointer border px-2.5 py-1 text-xs font-semibold"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--color-accent)',
                        color: 'var(--ink-on-accent)',
                        borderColor: 'var(--color-accent)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: 'var(--ink-light)',
                        borderColor: 'var(--border-on-dark)',
                      }
                }
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onResetCurrent}
          className="font-mono-num flex cursor-pointer items-center gap-1 border px-2 py-1 text-[10px] font-semibold uppercase hover:opacity-90"
          style={{
            borderColor: 'var(--border-on-dark)',
            color: 'var(--ink-light-muted)',
          }}
          title="重置为当前预设原文"
        >
          <RotateCcw className="h-3 w-3" />
          <span>RESET</span>
        </button>
      </div>

      {/* Quick Markdown Snippets */}
      <div
        className="flex flex-wrap items-center gap-1.5 border-b px-4 py-2"
        style={{ borderColor: 'var(--border-on-dark)' }}
      >
        <Code2 className="h-3.5 w-3.5" style={{ color: 'var(--ink-light-muted)' }} />
        {SNIPPETS.map((snip) => (
          <button
            key={snip.label}
            type="button"
            onClick={() => handleAppendSnippet(snip.content)}
            className="font-mono-num inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10.5px] font-medium hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface-obsidian)',
              borderColor: 'var(--border-on-dark)',
              color: 'var(--ink-light)',
            }}
          >
            <Plus className="h-2.5 w-2.5" />
            {snip.label.replace(/^\+\s*/, '')}
          </button>
        ))}
      </div>

      {/* Monospace Editor Textarea */}
      <textarea
        value={markdown}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        aria-label="Markdown 简历编辑区"
        className="font-mono-num min-h-[580px] flex-1 resize-y p-4 text-[13px] leading-relaxed focus:outline-none"
        style={{
          backgroundColor: 'var(--surface-obsidian)',
          color: 'var(--ink-light)',
        }}
        placeholder="# 你的姓名&#10;> 求职意向&#10;email@example.com | 138-0000-0000&#10;&#10;## 项目经历&#10;### 项目名 | 角色 | 2026.01 - 2026.12&#10;- 主导构建核心功能，将效率提升 **40%**。"
      />
    </section>
  );
}
