import { Check, Columns2, Moon, Palette, Share2, SlidersHorizontal, Sun } from 'lucide-react';
import { motion } from 'motion/react';

export type WorkspaceMode = 'single' | 'compare';
export type PaletteId = 'swiss-vermilion' | 'cyber-cyan';

interface HeaderBarProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  palette: PaletteId;
  onTogglePalette: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onCopyShareLink?: () => void;
  copied?: boolean;
  compareAvailable?: boolean;
}

export function HeaderBar({
  mode,
  onModeChange,
  palette,
  onTogglePalette,
  darkMode,
  onToggleDark,
  onCopyShareLink,
  copied = false,
  compareAvailable = false,
}: HeaderBarProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        backgroundColor: 'var(--surface-bone)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Mixed-font Editorial Brand Mark */}
        <div className="flex items-baseline gap-3">
          <div className="flex items-baseline leading-none select-none">
            <span
              className="font-display-serif text-2xl italic tracking-tight sm:text-3xl"
              style={{ color: 'var(--color-accent-strong)' }}
            >
              SCHED
            </span>
            <span
              className="font-display-sans text-2xl font-extrabold tracking-tight uppercase sm:text-3xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              LAB
            </span>
          </div>
          <span
            className="font-mono-num hidden border-l pl-3 text-[10px] font-medium tracking-[0.16em] uppercase md:inline-block"
            style={{
              color: 'var(--ink-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            CPU Telemetry · AI-Native SE
          </span>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="实验模式切换"
          className="flex items-center rounded border p-0.5"
          style={{
            backgroundColor: 'var(--surface-paper)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'single'}
            onClick={() => onModeChange('single')}
            className="relative flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors"
            style={{
              color: mode === 'single' ? 'var(--ink-inverse)' : 'var(--ink-primary)',
            }}
          >
            {mode === 'single' && (
              <motion.span
                layoutId="mode-indicator"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-xs"
                style={{ backgroundColor: 'var(--surface-inverse)' }}
              />
            )}
            <SlidersHorizontal className="relative z-10 h-3.5 w-3.5" strokeWidth={1.85} />
            <span className="relative z-10">单策略实验</span>
          </button>

          {compareAvailable && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'compare'}
              onClick={() => onModeChange('compare')}
              className="relative flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                color: mode === 'compare' ? 'var(--ink-inverse)' : 'var(--ink-primary)',
              }}
            >
              {mode === 'compare' && (
                <motion.span
                  layoutId="mode-indicator"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-xs"
                  style={{ backgroundColor: 'var(--surface-inverse)' }}
                />
              )}
              <Columns2 className="relative z-10 h-3.5 w-3.5" strokeWidth={1.85} />
              <span className="relative z-10">双策略同屏对比</span>
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePalette}
            aria-label="切换主题配色方案"
            className="font-mono-num flex h-9 cursor-pointer items-center gap-1.5 rounded border px-2.5 text-[11px] font-semibold tracking-wider uppercase transition-colors hover:opacity-90"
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
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border transition-colors hover:opacity-90"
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

          {onCopyShareLink && (
            <button
              type="button"
              onClick={onCopyShareLink}
              className="ln-btn"
              aria-label="复制当前实验配置链接"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>COPIED</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" strokeWidth={2} />
                  <span className="ln-btn-text">SHARE URL</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
