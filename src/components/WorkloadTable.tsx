import { Plus, Trash2 } from 'lucide-react';
import {
  MAX_ARRIVAL_TIME,
  MAX_BURST_TIME,
  MAX_PRIORITY,
  MAX_PROCESSES,
  MIN_PRIORITY,
  PROCESS_COLOR_TOKENS,
  type ProcessMetrics,
  type ProcessSpec,
} from '../core/types';
import { PROCESS_STYLES } from './processColors';

interface WorkloadTableProps {
  processes: readonly ProcessSpec[];
  metrics: readonly ProcessMetrics[];
  onChange: (next: ProcessSpec[]) => void;
}

export function WorkloadTable({ processes, metrics, onChange }: WorkloadTableProps) {
  const metricById = new Map(metrics.map((m) => [m.processId, m]));

  const handleFieldChange = (
    id: string,
    field: 'name' | 'arrivalTime' | 'burstTime' | 'priority',
    rawValue: string,
  ) => {
    const next = processes.map((proc) => {
      if (proc.id !== id) return proc;
      if (field === 'name') {
        return { ...proc, name: rawValue.slice(0, 18) };
      }
      const parsed = Math.round(Number(rawValue));
      if (!Number.isFinite(parsed)) return proc;
      if (field === 'arrivalTime') {
        return { ...proc, arrivalTime: Math.max(0, Math.min(MAX_ARRIVAL_TIME, parsed)) };
      }
      if (field === 'burstTime') {
        return { ...proc, burstTime: Math.max(1, Math.min(MAX_BURST_TIME, parsed)) };
      }
      return { ...proc, priority: Math.max(MIN_PRIORITY, Math.min(MAX_PRIORITY, parsed)) };
    });
    onChange(next);
  };

  const handleAddProcess = () => {
    if (processes.length >= MAX_PROCESSES) return;
    const existingNums = processes
      .map((p) => Number(p.id.replace(/^P/, '')))
      .filter((n) => Number.isInteger(n));
    const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1;
    const lastArrival = processes.length > 0 ? processes[processes.length - 1]!.arrivalTime : 0;
    const newProc: ProcessSpec = {
      id: `P${nextNum}`,
      name: `Task-${nextNum}`,
      arrivalTime: Math.min(MAX_ARRIVAL_TIME, lastArrival + 1),
      burstTime: 3,
      priority: 3,
      colorToken: PROCESS_COLOR_TOKENS[(nextNum - 1) % PROCESS_COLOR_TOKENS.length]!,
    };
    onChange([...processes, newProc]);
  };

  const handleRemove = (id: string) => {
    if (processes.length <= 1) return;
    onChange(processes.filter((p) => p.id !== id));
  };

  return (
    <section
      className="border"
      style={{
        backgroundColor: 'var(--surface-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <span
            className="font-mono-num text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            04 · PROCESS WORKLOAD CONTRACT TABLE
          </span>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            直接编辑到达时间、突发时长与优先级（1 最高），右侧实时回算各进程调度指标。
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddProcess}
          disabled={processes.length >= MAX_PROCESSES}
          className="font-mono-num flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          style={{
            backgroundColor: 'var(--surface-inverse)',
            color: 'var(--ink-inverse)',
            borderColor: 'var(--surface-inverse)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>ADD PROCESS ({processes.length}/{MAX_PROCESSES})</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr
              className="font-mono-num text-[10px] tracking-[0.12em] uppercase"
              style={{
                backgroundColor: 'var(--surface-dark)',
                color: 'var(--ink-light)',
              }}
            >
              <th className="px-3 py-2.5">PID</th>
              <th className="px-3 py-2.5">TASK NAME</th>
              <th className="px-3 py-2.5 text-right">ARRIVAL</th>
              <th className="px-3 py-2.5 text-right">BURST</th>
              <th className="px-3 py-2.5 text-right">PRIO (1-10)</th>
              <th className="px-3 py-2.5 text-right">FIRST</th>
              <th className="px-3 py-2.5 text-right">FINISH</th>
              <th className="px-3 py-2.5 text-right">TURNAROUND</th>
              <th className="px-3 py-2.5 text-right">WAITING</th>
              <th className="px-3 py-2.5 text-right">RESPONSE</th>
              <th className="px-3 py-2.5 text-center">DEL</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((proc) => {
              const m = metricById.get(proc.id);
              const style = PROCESS_STYLES[proc.colorToken];
              return (
                <tr
                  key={proc.id}
                  className="border-t transition-colors"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <td className="font-mono-num px-3 py-2 font-bold">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0"
                        style={{ backgroundColor: style.dot }}
                      />
                      {proc.id}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={proc.name}
                      onChange={(e) => handleFieldChange(proc.id, 'name', e.target.value)}
                      aria-label={`${proc.id} 名称`}
                      className="w-32 border px-2 py-1 text-xs"
                      style={{
                        backgroundColor: 'var(--surface-paper)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      min={0}
                      max={MAX_ARRIVAL_TIME}
                      value={proc.arrivalTime}
                      onChange={(e) => handleFieldChange(proc.id, 'arrivalTime', e.target.value)}
                      aria-label={`${proc.id} 到达时间`}
                      className="font-mono-num w-16 border px-2 py-1 text-right text-xs"
                      style={{
                        backgroundColor: 'var(--surface-paper)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      min={1}
                      max={MAX_BURST_TIME}
                      value={proc.burstTime}
                      onChange={(e) => handleFieldChange(proc.id, 'burstTime', e.target.value)}
                      aria-label={`${proc.id} 执行时长`}
                      className="font-mono-num w-16 border px-2 py-1 text-right text-xs"
                      style={{
                        backgroundColor: 'var(--surface-paper)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="number"
                      min={MIN_PRIORITY}
                      max={MAX_PRIORITY}
                      value={proc.priority}
                      onChange={(e) => handleFieldChange(proc.id, 'priority', e.target.value)}
                      aria-label={`${proc.id} 优先级`}
                      className="font-mono-num w-16 border px-2 py-1 text-right text-xs"
                      style={{
                        backgroundColor: 'var(--surface-paper)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    />
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right" style={{ color: 'var(--ink-secondary)' }}>
                    {m?.firstStartTime ?? '-'}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right" style={{ color: 'var(--ink-secondary)' }}>
                    {m?.completionTime ?? '-'}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right font-semibold">
                    {m?.turnaroundTime ?? '-'}
                  </td>
                  <td
                    className="font-mono-num px-3 py-2 text-right font-bold"
                    style={{
                      color:
                        m && m.waitingTime >= 15
                          ? 'var(--color-accent-strong)'
                          : 'var(--ink-primary)',
                    }}
                  >
                    {m?.waitingTime ?? '-'}
                  </td>
                  <td className="font-mono-num px-3 py-2 text-right" style={{ color: 'var(--ink-secondary)' }}>
                    {m?.responseTime ?? '-'}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemove(proc.id)}
                      disabled={processes.length <= 1}
                      aria-label={`删除进程 ${proc.id}`}
                      className="inline-flex cursor-pointer items-center justify-center p-1 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-25"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
