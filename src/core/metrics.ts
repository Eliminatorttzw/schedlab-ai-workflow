import type {
  NormalizedSchedulerOptions,
  ProcessMetrics,
  ProcessSpec,
  SimulationResult,
  TickSnapshot,
  TimelineSlice,
} from './types';

export interface RawTickRecord {
  readonly tick: number;
  readonly runningProcessId: string | null;
  readonly readyQueueIds: readonly string[];
  readonly completedIds: readonly string[];
  readonly effectivePriorities: Readonly<Record<string, number>>;
  readonly preemptedOutId: string | null;
}

function roundTo(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/**
 * Jain's Fairness Index computed over normalized slowdown (turnaround / burst).
 * Returns a value in (0, 1], where 1.0 indicates perfectly balanced relative responsiveness.
 */
function computeJainsFairness(metrics: readonly ProcessMetrics[]): number {
  if (metrics.length === 0) return 1;
  const ratios = metrics.map((m) => m.turnaroundTime / m.burstTime);
  const sum = ratios.reduce((acc, v) => acc + v, 0);
  const sumSq = ratios.reduce((acc, v) => acc + v * v, 0);
  if (sumSq === 0) return 1;
  return roundTo((sum * sum) / (metrics.length * sumSq), 3);
}

export function buildSimulationResult(
  processes: readonly ProcessSpec[],
  options: NormalizedSchedulerOptions,
  records: readonly RawTickRecord[],
  computeMs: number,
): SimulationResult {
  const makespan = records.length;
  const timeline: TimelineSlice[] = [];
  const snapshots: TickSnapshot[] = [];

  for (let i = 0; i < records.length; i++) {
    const rec = records[i]!;
    snapshots.push({
      tick: rec.tick,
      runningProcessId: rec.runningProcessId,
      readyQueueIds: rec.readyQueueIds,
      completedIds: rec.completedIds,
      effectivePriorities: rec.effectivePriorities,
    });

    const prev = timeline[timeline.length - 1];
    if (prev && prev.processId === rec.runningProcessId && !prev.preempted) {
      timeline[timeline.length - 1] = {
        ...prev,
        end: rec.tick + 1,
        preempted: rec.preemptedOutId !== null && rec.preemptedOutId === rec.runningProcessId,
      };
    } else {
      timeline.push({
        processId: rec.runningProcessId,
        start: rec.tick,
        end: rec.tick + 1,
        preempted: rec.preemptedOutId !== null && rec.preemptedOutId === rec.runningProcessId,
      });
    }
  }

  // Track first start and completion ticks per process
  const firstStartMap = new Map<string, number>();
  const completionMap = new Map<string, number>();
  for (const slice of timeline) {
    if (slice.processId === null) continue;
    if (!firstStartMap.has(slice.processId)) {
      firstStartMap.set(slice.processId, slice.start);
    }
    completionMap.set(slice.processId, slice.end);
  }

  const processMetrics: ProcessMetrics[] = processes.map((proc) => {
    const firstStartTime = firstStartMap.get(proc.id) ?? proc.arrivalTime;
    const completionTime = completionMap.get(proc.id) ?? proc.arrivalTime + proc.burstTime;
    const turnaroundTime = completionTime - proc.arrivalTime;
    const waitingTime = turnaroundTime - proc.burstTime;
    const responseTime = firstStartTime - proc.arrivalTime;

    return {
      processId: proc.id,
      arrivalTime: proc.arrivalTime,
      burstTime: proc.burstTime,
      priority: proc.priority,
      firstStartTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    };
  });

  const totalBurstTime = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const idleTime = Math.max(0, makespan - totalBurstTime);
  const cpuUtilization = makespan > 0 ? roundTo((totalBurstTime / makespan) * 100, 1) : 0;
  const throughput = makespan > 0 ? roundTo(processes.length / makespan, 3) : 0;

  const avgWaitingTime = roundTo(
    processMetrics.reduce((acc, m) => acc + m.waitingTime, 0) / processMetrics.length,
    2,
  );
  const avgTurnaroundTime = roundTo(
    processMetrics.reduce((acc, m) => acc + m.turnaroundTime, 0) / processMetrics.length,
    2,
  );
  const avgResponseTime = roundTo(
    processMetrics.reduce((acc, m) => acc + m.responseTime, 0) / processMetrics.length,
    2,
  );

  // Count transitions between two distinct active processes
  let contextSwitches = 0;
  let lastActiveProcessId: string | null = null;
  for (const slice of timeline) {
    if (slice.processId === null) continue;
    if (lastActiveProcessId !== null && lastActiveProcessId !== slice.processId) {
      contextSwitches += 1;
    }
    lastActiveProcessId = slice.processId;
  }

  const starvationDetected = processMetrics.some(
    (m) => m.waitingTime > totalBurstTime * 0.75 && m.waitingTime > 12,
  );

  return {
    options,
    timeline,
    snapshots,
    processMetrics,
    makespan,
    totalBurstTime,
    idleTime,
    cpuUtilization,
    throughput,
    avgWaitingTime,
    avgTurnaroundTime,
    avgResponseTime,
    contextSwitches,
    fairnessIndex: computeJainsFairness(processMetrics),
    starvationDetected,
    computeMs: roundTo(computeMs, 3),
  };
}
