import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Zap,
} from 'lucide-react';
import {
  ALGORITHM_META,
  type ProcessSpec,
  type SimulationResult,
  type TimelineSlice,
} from '../core/types';
import { PROCESS_STYLES } from './processColors';

interface GanttOscilloscopeProps {
  title?: string;
  processes: readonly ProcessSpec[];
  result: SimulationResult;
  currentTick: number;
  maxTick?: number;
  onTickChange: (tick: number) => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  speedMs?: number;
  onSpeedChange?: (ms: number) => void;
  showPlaybackBar?: boolean;
}

export function GanttOscilloscope({
  title = '02 · REAL-TIME GANTT OSCILLOSCOPE',
  processes,
  result,
  currentTick,
  maxTick,
  onTickChange,
  isPlaying = false,
  onTogglePlay,
  speedMs = 520,
  onSpeedChange,
  showPlaybackBar = true,
}: GanttOscilloscopeProps) {
  const [hoveredSlice, setHoveredSlice] = useState<TimelineSlice | null>(null);

  const processMap = new Map(processes.map((p) => [p.id, p]));
  const totalAxis = Math.max(1, maxTick ?? result.makespan);
  const clampedTick = Math.min(currentTick, result.makespan);
  const activeSnapIndex = Math.max(0, Math.min(result.snapshots.length - 1, clampedTick - 1));
  const activeSnap = clampedTick > 0 ? result.snapshots[activeSnapIndex] : null;

  const playheadPct = Math.min(100, (clampedTick / totalAxis) * 100);
  const algMeta = ALGORITHM_META[result.options.algorithm];

  // Build evenly spaced ruler ticks
  const step = totalAxis <= 24 ? 2 : totalAxis <= 48 ? 4 : 8;
  const rulerTicks: number[] = [];
  for (let t = 0; t <= totalAxis; t += step) {
    rulerTicks.push(t);
  }
  if (rulerTicks[rulerTicks.length - 1] !== totalAxis) {
    rulerTicks.push(totalAxis);
  }

  return (
    <section
      className="border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--surface-dark)',
        color: 'var(--ink-light)',
        borderColor: 'var(--border-strong)',
      }}
    >
      {/* Top Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4" style={{ color: 'var(--color-accent-off)' }} strokeWidth={2} />
          <span
            className="font-mono-num text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--color-accent-off)' }}
          >
            {title}
          </span>
          <span
            className="font-mono-num border px-2 py-0.5 text-[10px] font-semibold uppercase"
            style={{
              borderColor: 'var(--border-on-dark)',
              color: 'var(--ink-light)',
            }}
          >
            {algMeta.shortLabel}
            {result.options.algorithm === 'rr' ? ` Q=${result.options.quantum}` : ''}
            {result.options.algorithm === 'priority'
              ? result.options.agingInterval > 0
                ? ` AGING=${result.options.agingInterval}t`
                : result.options.preemptive
                  ? ' PREEMPT'
                  : ' NON-PREEMPT'
              : ''}
          </span>
          {result.starvationDetected && (
            <span className="font-mono-num inline-flex items-center gap-1 border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
              <AlertTriangle className="h-3 w-3" />
              STARVATION RISK
            </span>
          )}
        </div>

        <div className="font-mono-num flex items-center gap-3 text-xs">
          {hoveredSlice ? (
            <span style={{ color: 'var(--color-accent-off)' }}>
              INSPECT: {hoveredSlice.processId ?? 'IDLE'} [{hoveredSlice.start}–{hoveredSlice.end}) ·{' '}
              {hoveredSlice.end - hoveredSlice.start}t
              {hoveredSlice.preempted ? ' · PREEMPTED' : ''}
            </span>
          ) : (
            <span style={{ color: 'var(--ink-light-muted)' }}>
              MAKESPAN {result.makespan}t · COMPUTE {result.computeMs.toFixed(2)}ms
            </span>
          )}
          <span
            className="border px-2 py-0.5 font-bold"
            style={{
              borderColor: 'var(--color-accent)',
              color: 'var(--color-accent)',
            }}
          >
            TICK {String(clampedTick).padStart(2, '0')} / {String(result.makespan).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Gantt Track Container */}
      <div className="relative mt-4">
        <div
          className="relative flex h-16 w-full overflow-hidden border"
          style={{
            backgroundColor: 'var(--surface-obsidian)',
            borderColor: 'var(--border-on-dark)',
          }}
        >
          {result.timeline.map((slice, idx) => {
            const widthPct = ((slice.end - slice.start) / totalAxis) * 100;
            const proc = slice.processId ? processMap.get(slice.processId) : null;
            const visual = proc ? PROCESS_STYLES[proc.colorToken] : null;
            const isPast = clampedTick >= slice.end;
            const isCurrent = clampedTick > slice.start && clampedTick <= slice.end;
            const isFuture = clampedTick <= slice.start;

            return (
              <button
                key={`${slice.processId ?? 'idle'}-${slice.start}-${idx}`}
                type="button"
                onClick={() => onTickChange(slice.end)}
                onMouseEnter={() => setHoveredSlice(slice)}
                onMouseLeave={() => setHoveredSlice(null)}
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: isFuture
                    ? 'rgba(255, 255, 255, 0.04)'
                    : visual
                      ? visual.bg
                      : 'transparent',
                  color: isFuture
                    ? 'var(--ink-light)'
                    : visual
                      ? visual.text
                      : 'var(--ink-light-muted)',
                  borderRight: '1px solid rgba(0, 0, 0, 0.45)',
                  boxShadow:
                    isFuture && visual
                      ? `inset 0 3px 0 ${visual.dot}, inset 0 0 0 1px rgba(255, 255, 255, 0.14)`
                      : isCurrent
                        ? 'inset 0 0 0 2px #ffffff'
                        : undefined,
                }}
                className={`relative flex h-full cursor-pointer flex-col items-center justify-center overflow-hidden px-0.5 text-center transition-colors ${
                  visual ? '' : 'idle-hatch'
                }`}
                aria-label={`${slice.processId ?? 'CPU 空闲'} 时间段 ${slice.start} 到 ${slice.end}`}
              >
                <span
                  className="font-mono-num truncate text-xs font-bold leading-none"
                  style={isPast || isCurrent || !visual ? undefined : { opacity: 0.92 }}
                >
                  {slice.processId ?? 'IDLE'}
                </span>
                {widthPct >= 5.5 && (
                  <span
                    className="font-mono-num mt-1 truncate text-[10px] font-medium leading-none"
                    style={{ opacity: isFuture ? 0.72 : 0.85 }}
                  >
                    {slice.start}–{slice.end}
                  </span>
                )}
                {slice.preempted && (
                  <span
                    title="被抢占或时间片耗尽"
                    className="absolute top-0.5 right-0.5 inline-flex items-center"
                  >
                    <Zap className="h-2.5 w-2.5 fill-current" />
                  </span>
                )}
              </button>
            );
          })}

          {/* Unused trailing zone when dual-mode compares two different makespans */}
          {result.makespan < totalAxis && (
            <div
              style={{ width: `${((totalAxis - result.makespan) / totalAxis) * 100}%` }}
              className="idle-hatch flex h-full items-center justify-center opacity-40"
            >
              <span className="font-mono-num text-[10px] uppercase">DONE</span>
            </div>
          )}

          {/* Live Playhead Laser */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 transition-[left] duration-150"
            style={{
              left: `${playheadPct}%`,
              backgroundColor: 'var(--color-accent)',
            }}
          />
        </div>

        {/* Numeric Ruler */}
        <div className="relative mt-1.5 h-4 w-full">
          {rulerTicks.map((t) => (
            <span
              key={t}
              className="font-mono-num absolute -translate-x-1/2 text-[10px]"
              style={{
                left: `${(t / totalAxis) * 100}%`,
                color: 'var(--ink-light-muted)',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Live Ready Queue & Process State Telemetry */}
      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-xs"
        style={{
          backgroundColor: 'var(--surface-obsidian)',
          borderColor: 'var(--border-on-dark)',
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="font-mono-num flex items-center gap-1.5">
            <span className="text-[10px] uppercase" style={{ color: 'var(--ink-light-muted)' }}>
              RUNNING
            </span>
            <span
              className="px-1.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--ink-on-accent)',
              }}
            >
              {activeSnap ? (activeSnap.runningProcessId ?? 'IDLE') : 'READY (t=0)'}
            </span>
          </div>

          <div className="font-mono-num flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase" style={{ color: 'var(--ink-light-muted)' }}>
              READY QUEUE
            </span>
            {activeSnap && activeSnap.readyQueueIds.length > 0 ? (
              activeSnap.readyQueueIds.map((pid) => {
                const effPrio = activeSnap.effectivePriorities[pid];
                return (
                  <span
                    key={pid}
                    className="border px-1.5 py-0.5 text-[11px]"
                    style={{
                      borderColor: 'var(--border-on-dark)',
                      color: 'var(--ink-light)',
                    }}
                  >
                    {pid}
                    {result.options.algorithm === 'priority' && effPrio !== undefined
                      ? `(p=${effPrio})`
                      : ''}
                  </span>
                );
              })
            ) : (
              <span className="text-[11px]" style={{ color: 'var(--ink-light-muted)' }}>
                [ EMPTY ]
              </span>
            )}
          </div>
        </div>

        <div className="font-mono-num text-[11px]" style={{ color: 'var(--ink-light-muted)' }}>
          DONE: {activeSnap ? activeSnap.completedIds.length : 0} / {processes.length}
        </div>
      </div>

      {/* Playback Controls Bar */}
      {showPlaybackBar && onTogglePlay && onSpeedChange && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePlay}
              className="ln-btn h-8 px-3 text-xs"
              aria-label={isPlaying ? '暂停推演' : '播放推演'}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
            </button>

            <button
              type="button"
              onClick={() => onTickChange(Math.max(0, currentTick - 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border"
              style={{ borderColor: 'var(--border-on-dark)', color: 'var(--ink-light)' }}
              aria-label="步退 1 tick"
              title="步退 (←)"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onTickChange(Math.min(totalAxis, currentTick + 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border"
              style={{ borderColor: 'var(--border-on-dark)', color: 'var(--ink-light)' }}
              aria-label="步进 1 tick"
              title="步进 (→)"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onTickChange(0)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border"
              style={{ borderColor: 'var(--border-on-dark)', color: 'var(--ink-light)' }}
              aria-label="重置游标到起点"
              title="重置到 t=0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-1 items-center gap-3 min-w-[180px]">
            <input
              type="range"
              min={0}
              max={totalAxis}
              step={1}
              value={currentTick}
              onChange={(e) => onTickChange(Number(e.target.value))}
              className="sched-slider w-full"
              aria-label="时间轴进度滑块"
            />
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
                        backgroundColor: 'var(--color-accent)',
                        color: 'var(--ink-on-accent)',
                        borderColor: 'var(--color-accent)',
                      }
                    : {
                        borderColor: 'var(--border-on-dark)',
                        color: 'var(--ink-light-muted)',
                      }
                }
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
