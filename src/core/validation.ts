import {
  MAX_ARRIVAL_TIME,
  MAX_BURST_TIME,
  MAX_PRIORITY,
  MAX_PROCESSES,
  MAX_QUANTUM,
  MIN_PRIORITY,
  MIN_PROCESSES,
  MIN_QUANTUM,
  PROCESS_COLOR_TOKENS,
  type NormalizedSchedulerOptions,
  type ProcessColorToken,
  type ProcessSpec,
  type SchedulerAlgorithmId,
  type SchedulerOptions,
  type SimulationResult,
} from './types';

const VALID_ALGORITHMS: readonly SchedulerAlgorithmId[] = ['fcfs', 'sjf', 'srtf', 'rr', 'priority'];

export function isValidAlgorithmId(value: unknown): value is SchedulerAlgorithmId {
  return typeof value === 'string' && VALID_ALGORITHMS.includes(value as SchedulerAlgorithmId);
}

export function isValidColorToken(value: unknown): value is ProcessColorToken {
  return (
    typeof value === 'string' &&
    (PROCESS_COLOR_TOKENS as readonly string[]).includes(value)
  );
}

export function validateProcesses(processes: readonly ProcessSpec[]): string[] {
  const errors: string[] = [];
  if (processes.length < MIN_PROCESSES || processes.length > MAX_PROCESSES) {
    errors.push(`Process count must be between ${MIN_PROCESSES} and ${MAX_PROCESSES}.`);
  }

  const seenIds = new Set<string>();
  for (const proc of processes) {
    if (!proc.id || !/^[A-Za-z0-9_-]{1,12}$/.test(proc.id)) {
      errors.push(`Invalid process id "${proc.id}".`);
    } else if (seenIds.has(proc.id)) {
      errors.push(`Duplicate process id "${proc.id}".`);
    }
    seenIds.add(proc.id);

    if (
      !Number.isInteger(proc.arrivalTime) ||
      proc.arrivalTime < 0 ||
      proc.arrivalTime > MAX_ARRIVAL_TIME
    ) {
      errors.push(`Process ${proc.id} arrivalTime must be an integer in 0..${MAX_ARRIVAL_TIME}.`);
    }

    if (
      !Number.isInteger(proc.burstTime) ||
      proc.burstTime < 1 ||
      proc.burstTime > MAX_BURST_TIME
    ) {
      errors.push(`Process ${proc.id} burstTime must be an integer in 1..${MAX_BURST_TIME}.`);
    }

    if (
      !Number.isInteger(proc.priority) ||
      proc.priority < MIN_PRIORITY ||
      proc.priority > MAX_PRIORITY
    ) {
      errors.push(`Process ${proc.id} priority must be an integer in ${MIN_PRIORITY}..${MAX_PRIORITY}.`);
    }

    if (!isValidColorToken(proc.colorToken)) {
      errors.push(`Process ${proc.id} has unknown colorToken "${String(proc.colorToken)}".`);
    }
  }

  return errors;
}

export function normalizeSchedulerOptions(options: SchedulerOptions): NormalizedSchedulerOptions {
  if (!isValidAlgorithmId(options.algorithm)) {
    throw new Error(`Unsupported scheduler algorithm: ${String(options.algorithm)}`);
  }

  const rawQuantum = options.quantum ?? 2;
  const quantum = Math.min(MAX_QUANTUM, Math.max(MIN_QUANTUM, Math.round(rawQuantum)));
  const preemptive = options.preemptive ?? true;
  const rawAging = options.agingInterval ?? 0;
  const agingInterval = Number.isFinite(rawAging) ? Math.max(0, Math.min(20, Math.round(rawAging))) : 0;

  return {
    algorithm: options.algorithm,
    quantum,
    preemptive,
    agingInterval,
  };
}

export function assertSimulationInvariants(
  processes: readonly ProcessSpec[],
  result: SimulationResult,
): void {
  const expectedTotalBurst = processes.reduce((sum, p) => sum + p.burstTime, 0);
  if (result.totalBurstTime !== expectedTotalBurst) {
    throw new Error(
      `Total burst conservation violated: expected ${expectedTotalBurst}, got ${result.totalBurstTime}`,
    );
  }

  if (result.timeline.length === 0) {
    throw new Error('Timeline must not be empty for non-empty workloads.');
  }

  let cursor = 0;
  let activeBurst = 0;
  let idleBurst = 0;
  const arrivalById = new Map(processes.map((p) => [p.id, p.arrivalTime]));

  for (const slice of result.timeline) {
    if (slice.start !== cursor) {
      throw new Error(`Timeline gap or overlap at tick ${cursor} (got slice start ${slice.start}).`);
    }
    if (slice.end <= slice.start) {
      throw new Error(`Slice [${slice.start}, ${slice.end}) must have positive duration.`);
    }
    const len = slice.end - slice.start;
    if (slice.processId === null) {
      idleBurst += len;
    } else {
      const arrival = arrivalById.get(slice.processId);
      if (arrival === undefined) {
        throw new Error(`Unknown process ${slice.processId} in timeline.`);
      }
      if (slice.start < arrival) {
        throw new Error(
          `Process ${slice.processId} started at ${slice.start} before arrival ${arrival}.`,
        );
      }
      activeBurst += len;
    }
    cursor = slice.end;
  }

  if (cursor !== result.makespan) {
    throw new Error(`Timeline end ${cursor} does not equal makespan ${result.makespan}.`);
  }
  if (activeBurst !== expectedTotalBurst) {
    throw new Error(`Active timeline sum ${activeBurst} !== total burst ${expectedTotalBurst}.`);
  }
  if (idleBurst !== result.idleTime) {
    throw new Error(`Idle timeline sum ${idleBurst} !== reported idleTime ${result.idleTime}.`);
  }

  for (const m of result.processMetrics) {
    if (m.firstStartTime < m.arrivalTime) {
      throw new Error(`Process ${m.processId} firstStartTime < arrivalTime.`);
    }
    if (m.turnaroundTime !== m.completionTime - m.arrivalTime) {
      throw new Error(`Process ${m.processId} turnaround equation violated.`);
    }
    if (m.waitingTime !== m.turnaroundTime - m.burstTime || m.waitingTime < 0) {
      throw new Error(`Process ${m.processId} waitingTime invariant violated.`);
    }
    if (m.responseTime !== m.firstStartTime - m.arrivalTime || m.responseTime < 0) {
      throw new Error(`Process ${m.processId} responseTime invariant violated.`);
    }
  }
}
