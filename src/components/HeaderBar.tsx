import { Check, Download, Moon, Palette, Printer, Share2, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import {
  RESUME_TEMPLATE_IDS,
  RESUME_TEMPLATE_META,
  type ResumeTemplateId,
} from '../core/resume/types';

export type PaletteId = 'swiss-vermilion' | 'cyber-cyan';

interface HeaderBarProps {
  template: ResumeTemplateId;
  onTemplateChange: (tpl: ResumeTemplateId) => void;
  palette: PaletteId;
  onTogglePalette: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onExportMarkdown: () => void;
  onCopyShareLink: () => void;
  copied: boolean;
  onPrintPdf: () => void;
}

export function HeaderBar({
  template,
  onTemplateChange,
  palette,
  onTogglePalette,
  darkMode,
  onToggleDark,
  onExportMarkdown,
  onCopyShareLink,
  copied,
  onPrintPdf,
}: HeaderBarProps) {
  return (
    <header
      className="no-print sticky top-0 z-30 border-b"
      style={{
        backgroundColor: 'var(--surface-bone)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Mixed-Font Editorial Brand Mark */}
        <div className="flex items-baseline gap-3">
          <div className="flex items-baseline leading-none select-none">
            <span
              className="font-display-serif text-2xl italic tracking-tight sm:text-3xl"
              style={{ color: 'var(--color-accent-strong)' }}
            >
              FOLIO
            </span>
            <span
              className="font-display-sans text-2xl font-extrabold tracking-tight uppercase sm:text-3xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              MARK
            </span>
          </div>
          <span
            className="font-mono-num hidden border-l pl-3 text-[10px] font-medium tracking-[0.16em] uppercase lg:inline-block"
            style={{
              color: 'var(--ink-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            Markdown Resume &amp; ATS Workbench
          </span>
        </div>

        {/* 3 Print-Ready Resume Template Switcher */}
        <div
          role="tablist"
          aria-label="简历排版模板切换"
          className="flex items-center rounded border p-0.5"
          style={{
            backgroundColor: 'var(--surface-paper)',
            borderColor: 'var(--border-strong)',
          }}
        >
          {RESUME_TEMPLATE_IDS.map((tplId) => {
            const meta = RESUME_TEMPLATE_META[tplId];
            const active = template === tplId;
            return (
              <button
                key={tplId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTemplateChange(tplId)}
                className="relative flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                style={{
                  color: active ? 'var(--ink-inverse)' : 'var(--ink-primary)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="template-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-xs"
                    style={{ backgroundColor: 'var(--surface-inverse)' }}
                  />
                )}
                <span className="relative z-10">{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Utility & Export Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTogglePalette}
            aria-label="切换主题配色方案"
            className="font-mono-num flex h-9 cursor-pointer items-center gap-1.5 rounded border px-2.5 text-[11px] font-semibold tracking-wider uppercase hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <Palette className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span className="hidden sm:inline">
              {palette === 'swiss-vermilion' ? 'Vermilion' : 'Cyber Cyan'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? '切换浅色暖纸主题' : '切换深色碳黑主题'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            {darkMode ? (
              <Sun className="h-4 w-4" strokeWidth={1.85} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.85} />
            )}
          </button>

          <button
            type="button"
            onClick={onExportMarkdown}
            aria-label="导出 Markdown 源文件"
            className="font-mono-num flex h-9 cursor-pointer items-center gap-1.5 rounded border px-2.5 text-[11px] font-semibold uppercase hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span className="hidden md:inline">.MD</span>
          </button>

          <button
            type="button"
            onClick={onCopyShareLink}
            aria-label="复制当前简历分享链接"
            className="font-mono-num flex h-9 cursor-pointer items-center gap-1.5 rounded border px-2.5 text-[11px] font-semibold uppercase hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                <span className="hidden md:inline">SHARE</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="ln-btn"
            aria-label="导出或打印纯净 A4 PDF 简历"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={2.1} />
            <span className="ln-btn-text">EXPORT A4 PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
}
