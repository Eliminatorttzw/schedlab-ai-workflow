import {
  PROCESS_COLOR_TOKENS,
  type PresetWorkload,
  type ProcessSpec,
} from './types';

export const PRESET_WORKLOADS: readonly PresetWorkload[] = [
  {
    id: 'convoy',
    name: '护航效应 (Convoy Effect)',
    badge: 'CONVOY',
    description: 't=0 到达的超长计算任务阻塞后续 4 个短交互任务，直观暴露 FCFS 的队头阻塞与 SRTF 的抢占收益。',
    recommendedLeft: { algorithm: 'fcfs', quantum: 2, preemptive: true, agingInterval: 0 },
    recommendedRight: { algorithm: 'srtf', quantum: 2, preemptive: true, agingInterval: 0 },
    processes: [
      { id: 'P1', name: 'Batch-Render', arrivalTime: 0, burstTime: 12, priority: 5, colorToken: 'vermilion' },
      { id: 'P2', name: 'UI-Input', arrivalTime: 1, burstTime: 2, priority: 2, colorToken: 'cyan' },
      { id: 'P3', name: 'Audio-DSP', arrivalTime: 2, burstTime: 1, priority: 1, colorToken: 'amber' },
      { id: 'P4', name: 'Net-ACK', arrivalTime: 3, burstTime: 2, priority: 3, colorToken: 'cobalt' },
      { id: 'P5', name: 'Log-Flush', arrivalTime: 4, burstTime: 3, priority: 4, colorToken: 'emerald' },
    ],
  },
  {
    id: 'starvation',
    name: '饥饿陷阱 (Starvation Trap)',
    badge: 'AGING',
    description: '高优先级流持续涌入压制低优先级后台任务 P1；开启 Aging 老化周期可有效防止低优先级作业无限期饥饿。',
    recommendedLeft: { algorithm: 'priority', quantum: 2, preemptive: true, agingInterval: 0 },
    recommendedRight: { algorithm: 'priority', quantum: 2, preemptive: true, agingInterval: 2 },
    processes: [
      { id: 'P1', name: 'Cold-Backup', arrivalTime: 0, burstTime: 4, priority: 7, colorToken: 'rose' },
      { id: 'P2', name: 'Kernel-IRQ', arrivalTime: 0, burstTime: 4, priority: 2, colorToken: 'vermilion' },
      { id: 'P3', name: 'Sync-RPC', arrivalTime: 2, burstTime: 4, priority: 2, colorToken: 'cyan' },
      { id: 'P4', name: 'Watchdog', arrivalTime: 4, burstTime: 4, priority: 1, colorToken: 'amber' },
      { id: 'P5', name: 'Cache-Warm', arrivalTime: 7, burstTime: 4, priority: 2, colorToken: 'cobalt' },
      { id: 'P6', name: 'Metrics-Push', arrivalTime: 10, burstTime: 4, priority: 2, colorToken: 'emerald' },
    ],
  },
  {
    id: 'mixed',
    name: '双波次空闲混合 (Mixed Idle)',
    badge: 'MIXED',
    description: '包含两波到达集群与中间 CPU 空闲窗口（IDLE），检验调度器在非连续到达与不同突发长度下的综合表现。',
    recommendedLeft: { algorithm: 'rr', quantum: 2, preemptive: true, agingInterval: 0 },
    recommendedRight: { algorithm: 'sjf', quantum: 2, preemptive: true, agingInterval: 0 },
    processes: [
      { id: 'P1', name: 'Boot-Init', arrivalTime: 0, burstTime: 5, priority: 3, colorToken: 'vermilion' },
      { id: 'P2', name: 'Index-Scan', arrivalTime: 1, burstTime: 3, priority: 4, colorToken: 'cyan' },
      { id: 'P3', name: 'TLS-Verify', arrivalTime: 2, burstTime: 2, priority: 2, colorToken: 'amber' },
      { id: 'P4', name: 'Stream-Mux', arrivalTime: 13, burstTime: 6, priority: 3, colorToken: 'cobalt' },
      { id: 'P5', name: 'Frame-Diff', arrivalTime: 14, burstTime: 2, priority: 1, colorToken: 'violet' },
    ],
  },
  {
    id: 'quantum',
    name: '时间片竞争 (Quantum Race)',
    badge: 'RR-Q',
    description: '多任务同批抵达竞争 CPU，直观对比 Round-Robin（小时间片低响应）与非抢占策略在上下文切换开销上的权衡。',
    recommendedLeft: { algorithm: 'rr', quantum: 2, preemptive: true, agingInterval: 0 },
    recommendedRight: { algorithm: 'rr', quantum: 5, preemptive: true, agingInterval: 0 },
    processes: [
      { id: 'P1', name: 'Worker-A', arrivalTime: 0, burstTime: 7, priority: 3, colorToken: 'vermilion' },
      { id: 'P2', name: 'Worker-B', arrivalTime: 0, burstTime: 4, priority: 2, colorToken: 'cyan' },
      { id: 'P3', name: 'Worker-C', arrivalTime: 1, burstTime: 6, priority: 4, colorToken: 'amber' },
      { id: 'P4', name: 'Worker-D', arrivalTime: 2, burstTime: 3, priority: 1, colorToken: 'cobalt' },
      { id: 'P5', name: 'Worker-E', arrivalTime: 3, burstTime: 5, priority: 5, colorToken: 'emerald' },
    ],
  },
];

export function getPresetById(id: string): PresetWorkload {
  return PRESET_WORKLOADS.find((preset) => preset.id === id) ?? PRESET_WORKLOADS[0]!;
}

/** Deterministic PRNG (Mulberry32) so seeded workloads are 100% reproducible in Vitest and UI. */
export function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RANDOM_TASK_NAMES = [
  'Kernel-IO',
  'Render-Pass',
  'Codec-Enc',
  'SQL-Plan',
  'HTTP-Edge',
  'GC-Sweep',
  'Tensor-Op',
  'Auth-Hash',
  'Log-Sync',
  'DNS-Probe',
  'Zip-Stream',
  'Cache-Evict',
] as const;

export function generateSeededWorkload(seed: number, count = 6): ProcessSpec[] {
  const safeCount = Math.max(2, Math.min(10, Math.round(count)));
  const rand = createMulberry32(seed);
  const items: ProcessSpec[] = [];

  for (let i = 0; i < safeCount; i++) {
    const arrivalTime = i === 0 ? 0 : Math.floor(rand() * 11);
    const burstTime = 1 + Math.floor(rand() * 9);
    const priority = 1 + Math.floor(rand() * 8);
    items.push({
      id: `P${i + 1}`,
      name: RANDOM_TASK_NAMES[i % RANDOM_TASK_NAMES.length]!,
      arrivalTime,
      burstTime,
      priority,
      colorToken: PROCESS_COLOR_TOKENS[i % PROCESS_COLOR_TOKENS.length]!,
    });
  }

  return items.sort((a, b) => a.arrivalTime - b.arrivalTime || a.id.localeCompare(b.id));
}
