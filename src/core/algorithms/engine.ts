import { buildSimulationResult, type RawTickRecord } from '../metrics';
import type {
  NormalizedSchedulerOptions,
  ProcessSpec,
  SimulationResult,
} from '../types';
import { normalizeSchedulerOptions, validateProcesses } from '../validation';

interface RuntimeProcess {
  readonly spec: ProcessSpec;
  remaining: number;
  readyWaitTicks: number;
  completed: boolean;
}

function compareByArrivalAndId(a: RuntimeProcess, b: RuntimeProcess): number {
  return a.spec.arrivalTime - b.spec.arrivalTime || a.spec.id.localeCompare(b.spec.id);
}

function getEffectivePriority(proc: RuntimeProcess, agingInterval: number): number {
  if (agingInterval <= 0) {
    return proc.spec.priority;
  }
  const boost = Math.floor(proc.readyWaitTicks / agingInterval);
  return Math.max(1, proc.spec.priority - boost);
}

function pickCandidate(
  ready: readonly RuntimeProcess[],
  options: NormalizedSchedulerOptions,
): RuntimeProcess | null {
  if (ready.length === 0) return null;

  switch (options.algorithm) {
    case 'fcfs':
      return [...ready].sort(compareByArrivalAndId)[0] ?? null;

    case 'sjf':
      return (
        [...ready].sort(
          (a, b) => a.spec.burstTime - b.spec.burstTime || compareByArrivalAndId(a, b),
        )[0] ?? null
      );

    case 'srtf':
      return (
        [...ready].sort(
          (a, b) => a.remaining - b.remaining || compareByArrivalAndId(a, b),
        )[0] ?? null
      );

    case 'priority':
      return (
        [...ready].sort((a, b) => {
          const effA = getEffectivePriority(a, options.agingInterval);
          const effB = getEffectivePriority(b, options.agingInterval);
          return effA - effB || compareByArrivalAndId(a, b);
        })[0] ?? null
      );

    case 'rr':
      return ready[0] ?? null;
  }
}

export function executeSchedule(
  processes: readonly ProcessSpec[],
  rawOptions: Parameters<typeof normalizeSchedulerOptions>[0],
): SimulationResult {
  const errors = validateProcesses(processes);
  if (errors.length > 0) {
    throw new Error(`Invalid workload: ${errors.join(' ')}`);
  }

  const options = normalizeSchedulerOptions(rawOptions);
  const startTime = performance.now();

  const runtime: RuntimeProcess[] = processes.map((spec) => ({
    spec,
    remaining: spec.burstTime,
    readyWaitTicks: 0,
    completed: false,
  }));

  const sortedByArrival = [...runtime].sort(compareByArrivalAndId);
  let arrivalIndex = 0;

  // Ready queue preserves arrival / round-robin order
  const readyQueue: RuntimeProcess[] = [];
  const completedIds: string[] = [];
  const records: RawTickRecord[] = [];

  let current: RuntimeProcess | null = null;
  let quantumUsed = 0;
  let tick = 0;

  const totalProcesses = runtime.length;
  const maxSafeTicks =
    processes.reduce((sum, p) => sum + p.burstTime, 0) +
    Math.max(...processes.map((p) => p.arrivalTime)) +
    5;

  const enqueueArrivalsAt = (currentTick: number) => {
    while (
      arrivalIndex < sortedByArrival.length &&
      sortedByArrival[arrivalIndex]!.spec.arrivalTime <= currentTick
    ) {
      readyQueue.push(sortedByArrival[arrivalIndex]!);
      arrivalIndex += 1;
    }
  };

  while (completedIds.length < totalProcesses && tick <= maxSafeTicks) {
    // 1. Enqueue all processes arriving at this tick
    enqueueArrivalsAt(tick);

    // 2. Check preemption if a process is currently running
    let preemptedBeforeTick = false;
    if (current !== null) {
      if (options.algorithm === 'srtf') {
        const bestReady = pickCandidate(readyQueue, options);
        if (bestReady && bestReady.remaining < current.remaining) {
          readyQueue.push(current);
          current = null;
          preemptedBeforeTick = true;
        }
      } else if (options.algorithm === 'priority' && options.preemptive) {
        const bestReady = pickCandidate(readyQueue, options);
        if (
          bestReady &&
          getEffectivePriority(bestReady, options.agingInterval) <
            getEffectivePriority(current, options.agingInterval)
        ) {
          readyQueue.push(current);
          current = null;
          preemptedBeforeTick = true;
        }
      }
    }

    // Mark previous tick record as preempted if current was swapped out before finishing
    if (preemptedBeforeTick && records.length > 0) {
      const last = records[records.length - 1]!;
      records[records.length - 1] = {
        ...last,
        preemptedOutId: last.runningProcessId,
      };
    }

    // 3. Dispatch next process if CPU is idle
    if (current === null && readyQueue.length > 0) {
      const next = pickCandidate(readyQueue, options);
      if (next) {
        const idx = readyQueue.indexOf(next);
        if (idx >= 0) {
          readyQueue.splice(idx, 1);
        }
        current = next;
        quantumUsed = 0;
      }
    }

    // 4. Compute effective priorities map for snapshot transparency
    const effectivePriorities: Record<string, number> = {};
    for (const p of runtime) {
      effectivePriorities[p.spec.id] = getEffectivePriority(p, options.agingInterval);
    }

    // 5. Execute 1 tick
    const runningId = current ? current.spec.id : null;
    let preemptedOutId: string | null = null;

    if (current !== null) {
      current.remaining -= 1;
      quantumUsed += 1;
    }

    // Processes waiting in readyQueue accumulate readyWaitTicks during this tick
    for (const waitingProc of readyQueue) {
      waitingProc.readyWaitTicks += 1;
    }

    const readySnapshotIds = readyQueue.map((p) => p.spec.id);

    // 6. Post-tick transitions: completion or Round-Robin quantum expiry
    if (current !== null) {
      if (current.remaining === 0) {
        current.completed = true;
        completedIds.push(current.spec.id);
        current = null;
        quantumUsed = 0;
      } else if (options.algorithm === 'rr' && quantumUsed >= options.quantum) {
        // Arrivals at tick + 1 enter the ready queue before the quantum-expired process re-enqueues
        enqueueArrivalsAt(tick + 1);
        if (readyQueue.length > 0) {
          preemptedOutId = current.spec.id;
          readyQueue.push(current);
          current = null;
        }
        quantumUsed = 0;
      }
    }

    records.push({
      tick,
      runningProcessId: runningId,
      readyQueueIds: readySnapshotIds,
      completedIds: [...completedIds],
      effectivePriorities,
      preemptedOutId,
    });

    tick += 1;
  }

  const computeMs = performance.now() - startTime;
  return buildSimulationResult(processes, options, records, computeMs);
}
