import { Pause, Play, RotateCcw, SkipBack, SkipForward, Trophy } from 'lucide-react';
import type { CompareSummary } from '../core/compare';
import type { SimulationResult } from '../core/types';

interface RaceCompareBannerProps {
  summary: CompareSummary;
  leftResult: SimulationResult;
  rightResult: SimulationResult;
  currentTick: number;
  maxTick: number;
  onTickChange: (tick: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speedMs: number;
  onSpeedChange: (ms: number) => void;
}

export function RaceCompareBanner({
  summary,
  leftResult,
  rightResult,
  currentTick,
  maxTick,
  onTickChange,
  isPlaying,
  onTogglePlay,
  speedMs,
  onSpeedChange,
}: RaceCompareBannerProps) {
  return (
    <section
      className="border p-4"
      style={{
        backgroundColor: 'var(--surface-card)',
        borderColor: 'var(--color-accent)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--ink-on-accent)',
            }}
          >
            <Trophy className="h-4 w-4" strokeWidth={2} />
          </div>
          <div>
            <span
              className="font-mono-num text-[10px] font-bold tracking-[0.14em] uppercase"
              style={{ color: 'var(--color-accent-strong)' }}
            >
              DUAL-STRATEGY SYNCHRONIZED RACE SUMMARY
            </span>
            <p className="mt-0.5 text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
              {summary.headline}
            </p>
          </div>
        </div>

        {/* Delta Telemetry Pills */}
        <div className="font-mono-num flex flex-wrap items-center gap-2 text-xs">
          <div
            className="border px-2.5 py-1"
            style={{ backgroundColor: 'var(--surface-paper)', borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
              AVG WAIT{' '}
            </span>
            <span className="font-bold">
              {leftResult.avgWaitingTime.toFixed(2)}t → {rightResult.avgWaitingTime.toFixed(2)}t
            </span>
          </div>

          <div
            className="border px-2.5 py-1"
            style={{ backgroundColor: 'var(--surface-paper)', borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
              AVG RESP{' '}
            </span>
            <span className="font-bold">
              {leftResult.avgResponseTime.toFixed(2)}t → {rightResult.avgResponseTime.toFixed(2)}t
            </span>
          </div>

          <div
            className="border px-2.5 py-1"
            style={{ backgroundColor: 'var(--surface-paper)', borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
              CTX SWAPS{' '}
            </span>
            <span className="font-bold">
              {leftResult.contextSwitches} vs {rightResult.contextSwitches}
            </span>
          </div>

          <div
            className="border px-2.5 py-1"
            style={{ backgroundColor: 'var(--surface-paper)', borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
              JAIN FAIRNESS{' '}
            </span>
            <span className="font-bold">
              {leftResult.fairnessIndex.toFixed(3)} vs {rightResult.fairnessIndex.toFixed(3)}
            </span>
          </div>
        </div>
      </div>

      {/* Synchronized Playback Deck */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className="ln-btn h-8 px-3 text-xs"
            aria-label={isPlaying ? '暂停双策略同步推演' : '播放双策略同步推演'}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'PAUSE SYNC' : 'RACE SYNC'}</span>
          </button>

          <button
            type="button"
            onClick={() => onTickChange(Math.max(0, currentTick - 1))}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
            aria-label="同步步退 1 tick"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onTickChange(Math.min(maxTick, currentTick + 1))}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
            aria-label="同步步进 1 tick"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onTickChange(0)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border"
            style={{
              backgroundColor: 'var(--surface-paper)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
            aria-label="同步重置到起点"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex min-w-[200px] flex-1 items-center gap-3">
          <input
            type="range"
            min={0}
            max={maxTick}
            step={1}
            value={currentTick}
            onChange={(e) => onTickChange(Number(e.target.value))}
            className="sched-slider w-full"
            aria-label="双策略同步时间轴滑块"
          />
          <span className="font-mono-num text-xs font-bold whitespace-nowrap">
            SYNC TICK {String(currentTick).padStart(2, '0')} / {String(maxTick).padStart(2, '0')}
          </span>
        </div>

        <div className="font-mono-num flex items-center gap-1 text-[11px]">
          {[
            { label: '1x', ms: 520 },
            { label: '2x', ms: 260 },
            { label: '4x', ms: 120 },
          ].map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => onSpeedChange(s.ms)}
              className="cursor-pointer border px-2 py-1 font-semibold"
              style={
                speedMs === s.ms
                  ? {
                      backgroundColor: 'var(--surface-inverse)',
                      color: 'var(--ink-inverse)',
                      borderColor: 'var(--surface-inverse)',
                    }
                  : {
                      backgroundColor: 'var(--surface-paper)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--ink-primary)',
                    }
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
