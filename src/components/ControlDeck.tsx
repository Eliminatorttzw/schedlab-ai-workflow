import { Cpu, Dices, ShieldAlert, Timer } from 'lucide-react';
import {
  ALGORITHM_META,
  type SchedulerAlgorithmId,
  type SchedulerOptions,
} from '../core/types';
import { PRESET_WORKLOADS } from '../core/presets';

const ALGORITHMS: readonly SchedulerAlgorithmId[] = ['fcfs', 'sjf', 'srtf', 'rr', 'priority'];

interface ControlDeckProps {
  label?: string;
  options: SchedulerOptions;
  onOptionsChange: (next: SchedulerOptions) => void;
  activePresetId: string | null;
  onSelectPreset?: (presetId: string) => void;
  seed?: number;
  onGenerateSeeded?: () => void;
  compact?: boolean;
}

export function ControlDeck({
  label = '01 · 调度策略与实验场景',
  options,
  onOptionsChange,
  activePresetId,
  onSelectPreset,
  seed,
  onGenerateSeeded,
  compact = false,
}: ControlDeckProps) {
  const meta = ALGORITHM_META[options.algorithm];
  const quantum = options.quantum ?? 2;
  const preemptive = options.preemptive ?? true;
  const agingInterval = options.agingInterval ?? 0;

  return (
    <section
      className="border p-4"
      style={{
        backgroundColor: 'var(--surface-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5" style={{ color: 'var(--color-accent-strong)' }} strokeWidth={2} />
          <span
            className="font-mono-num text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            {label}
          </span>
        </div>
        <span
          className="text-xs font-medium"
          style={{ color: 'var(--ink-secondary)' }}
        >
          {meta.name}
        </span>
      </div>

      {/* Algorithm Selector + Dynamic Strategy Parameters */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="调度算法选择">
          {ALGORITHMS.map((alg) => {
            const active = options.algorithm === alg;
            return (
              <button
                key={alg}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onOptionsChange({ ...options, algorithm: alg })}
                className="font-mono-num cursor-pointer border px-3 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--color-accent)',
                        color: 'var(--ink-on-accent)',
                        borderColor: 'var(--color-accent)',
                      }
                    : {
                        backgroundColor: 'var(--surface-paper)',
                        color: 'var(--ink-primary)',
                        borderColor: 'var(--border-strong)',
                      }
                }
              >
                {ALGORITHM_META[alg].shortLabel}
              </button>
            );
          })}
        </div>

        {/* Strategy-specific parameter strip */}
        <div className="flex flex-wrap items-center gap-3">
          {options.algorithm === 'rr' && (
            <label
              className="font-mono-num flex items-center gap-2 border px-2.5 py-1 text-xs"
              style={{
                backgroundColor: 'var(--surface-paper)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              <Timer className="h-3.5 w-3.5" style={{ color: 'var(--color-accent-strong)' }} />
              <span>QUANTUM</span>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={quantum}
                onChange={(e) =>
                  onOptionsChange({ ...options, quantum: Number(e.target.value) })
                }
                className="sched-slider w-20"
                aria-label="Round-Robin 时间片大小"
              />
              <span className="w-7 text-right font-bold">{quantum}t</span>
            </label>
          )}

          {options.algorithm === 'priority' && (
            <>
              <label
                className="font-mono-num flex cursor-pointer items-center gap-2 border px-2.5 py-1 text-xs"
                style={{
                  backgroundColor: 'var(--surface-paper)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                }}
              >
                <input
                  type="checkbox"
                  checked={preemptive}
                  onChange={(e) =>
                    onOptionsChange({ ...options, preemptive: e.target.checked })
                  }
                  className="accent-current"
                />
                <span>PREEMPTIVE 抢占</span>
              </label>

              <label
                className="font-mono-num flex items-center gap-2 border px-2.5 py-1 text-xs"
                style={{
                  backgroundColor: 'var(--surface-paper)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                }}
              >
                <ShieldAlert className="h-3.5 w-3.5" style={{ color: 'var(--color-accent-strong)' }} />
                <span>AGING</span>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={1}
                  value={agingInterval}
                  onChange={(e) =>
                    onOptionsChange({ ...options, agingInterval: Number(e.target.value) })
                  }
                  className="sched-slider w-20"
                  aria-label="Priority 老化周期"
                />
                <span className="w-12 text-right font-bold">
                  {agingInterval === 0 ? 'OFF' : `${agingInterval}t`}
                </span>
              </label>
            </>
          )}
        </div>
      </div>

      {!compact && (
        <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          {meta.summary}
        </p>
      )}

      {/* Presets Strip */}
      {onSelectPreset && (
        <div
          className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="font-mono-num mr-1 text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ink-muted)' }}
            >
              PRESETS
            </span>
            {PRESET_WORKLOADS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className="cursor-pointer border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--surface-inverse)',
                          color: 'var(--ink-inverse)',
                          borderColor: 'var(--surface-inverse)',
                        }
                      : {
                          backgroundColor: 'var(--surface-bone)',
                          color: 'var(--ink-primary)',
                          borderColor: 'var(--border-subtle)',
                        }
                  }
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          {onGenerateSeeded && (
            <button
              type="button"
              onClick={onGenerateSeeded}
              className="font-mono-num flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--surface-paper)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            >
              <Dices className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>随机种子{seed ? ` #${seed}` : ''}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
