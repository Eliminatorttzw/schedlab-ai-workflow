import type { SimulationResult } from '../core/types';

interface NotchMetricsGridProps {
  result: SimulationResult;
}

interface MetricCardItem {
  readonly eyebrow: string;
  readonly label: string;
  readonly value: string;
  readonly unit: string;
  readonly highlight?: boolean;
}

export function NotchMetricsGrid({ result }: NotchMetricsGridProps) {
  const items: readonly MetricCardItem[] = [
    {
      eyebrow: 'WAIT AVG',
      label: '平均等待时间',
      value: result.avgWaitingTime.toFixed(2),
      unit: 'ticks',
      highlight: true,
    },
    {
      eyebrow: 'TURNAROUND',
      label: '平均周转时间',
      value: result.avgTurnaroundTime.toFixed(2),
      unit: 'ticks',
    },
    {
      eyebrow: 'RESPONSE',
      label: '平均响应时间',
      value: result.avgResponseTime.toFixed(2),
      unit: 'ticks',
    },
    {
      eyebrow: 'CPU UTIL',
      label: 'CPU 利用率',
      value: `${result.cpuUtilization.toFixed(1)}%`,
      unit: `idle ${result.idleTime}t`,
    },
    {
      eyebrow: 'CTX SWITCH',
      label: '上下文切换',
      value: String(result.contextSwitches),
      unit: 'swaps',
    },
    {
      eyebrow: 'JAIN INDEX',
      label: '公平性指数',
      value: result.fairnessIndex.toFixed(3),
      unit: `tp ${result.throughput.toFixed(2)}`,
    },
  ];

  return (
    <section aria-label="调度性能指标">
      <div className="mb-2 flex items-center justify-between">
        <span
          className="font-mono-num text-[11px] font-semibold tracking-[0.14em] uppercase"
          style={{ color: 'var(--ink-muted)' }}
        >
          03 · TELEMETRY PERFORMANCE METRICS
        </span>
        <span className="font-mono-num text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
          ALL VALUES TABULAR-NUMS
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <article
            key={item.eyebrow}
            className="group relative flex min-h-[104px] flex-col justify-between p-3.5 transition-colors"
            style={{ backgroundColor: 'var(--surface-card)' }}
          >
            {/* Chamfered Notch SVG Border (Lando Editorial Signature) */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full transition-colors"
              viewBox="0 0 200 112"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M1 1 H199 V84 L172 111 H1 Z"
                fill="none"
                stroke={item.highlight ? 'var(--color-accent)' : 'var(--border-strong)'}
                strokeWidth={item.highlight ? '1.8' : '1.2'}
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <div className="flex items-center justify-between">
              <span
                className="font-mono-num text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{
                  color: item.highlight ? 'var(--color-accent-strong)' : 'var(--ink-muted)',
                }}
              >
                {item.eyebrow}
              </span>
            </div>

            <div className="my-1">
              <div
                className="font-mono-num text-2xl font-bold tracking-tight leading-none"
                style={{ color: 'var(--ink-primary)' }}
              >
                {item.value}
              </div>
              <div className="mt-1 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                {item.label}
              </div>
            </div>

            <div className="flex justify-end pr-4">
              <span
                className="font-mono-num text-[10px] font-medium uppercase"
                style={{ color: 'var(--ink-muted)' }}
              >
                {item.unit}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
