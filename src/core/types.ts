export type SchedulerAlgorithmId = 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'priority';

export const MIN_PROCESSES = 1;
export const MAX_PROCESSES = 12;
export const MAX_ARRIVAL_TIME = 100;
export const MAX_BURST_TIME = 50;
export const MIN_PRIORITY = 1;
export const MAX_PRIORITY = 10;
export const MIN_QUANTUM = 1;
export const MAX_QUANTUM = 20;

export const PROCESS_COLOR_TOKENS = [
  'vermilion',
  'cyan',
  'amber',
  'cobalt',
  'emerald',
  'rose',
  'violet',
  'slate',
] as const;

export type ProcessColorToken = (typeof PROCESS_COLOR_TOKENS)[number];

export interface ProcessSpec {
  readonly id: string;
  readonly name: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly priority: number;
  readonly colorToken: ProcessColorToken;
}

export interface SchedulerOptions {
  readonly algorithm: SchedulerAlgorithmId;
  readonly quantum?: number;
  readonly preemptive?: boolean;
  readonly agingInterval?: number;
}

export interface NormalizedSchedulerOptions {
  readonly algorithm: SchedulerAlgorithmId;
  readonly quantum: number;
  readonly preemptive: boolean;
  readonly agingInterval: number;
}

export interface TimelineSlice {
  readonly processId: string | null;
  readonly start: number;
  readonly end: number;
  readonly preempted: boolean;
}

export interface ProcessMetrics {
  readonly processId: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly priority: number;
  readonly firstStartTime: number;
  readonly completionTime: number;
  readonly turnaroundTime: number;
  readonly waitingTime: number;
  readonly responseTime: number;
}

export interface TickSnapshot {
  readonly tick: number;
  readonly runningProcessId: string | null;
  readonly readyQueueIds: readonly string[];
  readonly completedIds: readonly string[];
  readonly effectivePriorities: Readonly<Record<string, number>>;
}

export interface SimulationResult {
  readonly options: NormalizedSchedulerOptions;
  readonly timeline: readonly TimelineSlice[];
  readonly snapshots: readonly TickSnapshot[];
  readonly processMetrics: readonly ProcessMetrics[];
  readonly makespan: number;
  readonly totalBurstTime: number;
  readonly idleTime: number;
  readonly cpuUtilization: number;
  readonly throughput: number;
  readonly avgWaitingTime: number;
  readonly avgTurnaroundTime: number;
  readonly avgResponseTime: number;
  readonly contextSwitches: number;
  readonly fairnessIndex: number;
  readonly starvationDetected: boolean;
  readonly computeMs: number;
}

export interface PresetWorkload {
  readonly id: string;
  readonly name: string;
  readonly badge: string;
  readonly description: string;
  readonly recommendedLeft: SchedulerOptions;
  readonly recommendedRight: SchedulerOptions;
  readonly processes: readonly ProcessSpec[];
}

export interface AlgorithmMeta {
  readonly id: SchedulerAlgorithmId;
  readonly shortLabel: string;
  readonly name: string;
  readonly preemptiveByNature: boolean;
  readonly summary: string;
}

export const ALGORITHM_META: Readonly<Record<SchedulerAlgorithmId, AlgorithmMeta>> = {
  fcfs: {
    id: 'fcfs',
    shortLabel: 'FCFS',
    name: '先来先服务 (First-Come First-Served)',
    preemptiveByNature: false,
    summary: '按到达顺序非抢占执行，零饥饿但易在长短混合负载下触发护航效应。',
  },
  sjf: {
    id: 'sjf',
    shortLabel: 'SJF',
    name: '短作业优先 (Shortest Job First)',
    preemptiveByNature: false,
    summary: '非抢占式选择当前就绪队列中总运行时间最短的作业，显著压缩平均等待。',
  },
  srtf: {
    id: 'srtf',
    shortLabel: 'SRTF',
    name: '最短剩余时间优先 (Preemptive SJF)',
    preemptiveByNature: true,
    summary: '新到达作业若剩余时间更短则立即抢占，理论上达到最小平均等待时间。',
  },
  rr: {
    id: 'rr',
    shortLabel: 'RR',
    name: '时间片轮转 (Round-Robin)',
    preemptiveByNature: true,
    summary: '为就绪进程轮流分配固定时间片 Quantum，兼顾响应延迟与交互公平性。',
  },
  priority: {
    id: 'priority',
    shortLabel: 'PRIORITY',
    name: '优先级调度 (Priority + Aging)',
    preemptiveByNature: true,
    summary: '按优先级数值（1 最高）调度；可配置抢占与 Aging 老化机制防止低优先级饥饿。',
  },
};
