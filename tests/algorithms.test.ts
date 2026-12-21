import { describe, expect, it } from 'vitest';
import { runSimulation } from '../src/core/algorithms';
import { getPresetById, PRESET_WORKLOADS } from '../src/core/presets';
import type { ProcessSpec, SchedulerAlgorithmId } from '../src/core/types';
import { assertSimulationInvariants } from '../src/core/validation';

const ALL_ALGORITHMS: readonly SchedulerAlgorithmId[] = ['fcfs', 'sjf', 'srtf', 'rr', 'priority'];

describe('CPU Scheduling Engine & Mathematical Invariants', () => {
  it('satisfies timeline conservation and metric equations across all presets and algorithms', () => {
    for (const preset of PRESET_WORKLOADS) {
      for (const algorithm of ALL_ALGORITHMS) {
        const result = runSimulation(preset.processes, {
          algorithm,
          quantum: 2,
          preemptive: true,
          agingInterval: algorithm === 'priority' ? 2 : 0,
        });
        expect(() => assertSimulationInvariants(preset.processes, result)).not.toThrow();
        expect(result.snapshots).toHaveLength(result.makespan);
        expect(result.fairnessIndex).toBeGreaterThan(0);
        expect(result.fairnessIndex).toBeLessThanOrEqual(1);
      }
    }
  });

  it('demonstrates Convoy Effect mitigation: SRTF & SJF strictly beat FCFS on avgWaitingTime', () => {
    const convoy = getPresetById('convoy').processes;
    const fcfs = runSimulation(convoy, { algorithm: 'fcfs' });
    const sjf = runSimulation(convoy, { algorithm: 'sjf' });
    const srtf = runSimulation(convoy, { algorithm: 'srtf' });

    expect(srtf.avgWaitingTime).toBeLessThan(sjf.avgWaitingTime);
    expect(sjf.avgWaitingTime).toBeLessThan(fcfs.avgWaitingTime);
    // In SRTF, P1 starts at t=0 and is preempted at t=1 by shorter P2 (burst=2 < rem=11)
    expect(srtf.timeline[0]?.processId).toBe('P1');
    expect(srtf.timeline[0]?.end).toBe(1);
    expect(srtf.timeline[0]?.preempted).toBe(true);
    expect(srtf.timeline[1]?.processId).toBe('P2');
  });

  it('enforces Round-Robin quantum upper bound when competing processes are ready', () => {
    const workload = getPresetById('quantum').processes;
    const quantum = 2;
    const rr = runSimulation(workload, { algorithm: 'rr', quantum });

    for (const slice of rr.timeline) {
      if (slice.processId === null) continue;
      const sliceDuration = slice.end - slice.start;
      // While other processes were waiting in ready queue, a single slice cannot exceed quantum
      const snapAtEnd = rr.snapshots[slice.end - 1];
      if (snapAtEnd && snapAtEnd.readyQueueIds.length > 0) {
        expect(sliceDuration).toBeLessThanOrEqual(quantum);
      }
    }
    expect(rr.contextSwitches).toBeGreaterThan(4);
  });

  it('mitigates low-priority starvation when Aging is enabled', () => {
    const trap = getPresetById('starvation').processes;
    const withoutAging = runSimulation(trap, {
      algorithm: 'priority',
      preemptive: true,
      agingInterval: 0,
    });
    const withAging = runSimulation(trap, {
      algorithm: 'priority',
      preemptive: true,
      agingInterval: 2,
    });

    const p1NoAging = withoutAging.processMetrics.find((m) => m.processId === 'P1')!;
    const p1WithAging = withAging.processMetrics.find((m) => m.processId === 'P1')!;

    expect(withoutAging.starvationDetected).toBe(true);
    expect(p1WithAging.waitingTime).toBeLessThan(p1NoAging.waitingTime);
    expect(p1WithAging.completionTime).toBeLessThan(p1NoAging.completionTime);
  });

  it('respects non-preemptive vs preemptive Priority scheduling toggle', () => {
    const workload: ProcessSpec[] = [
      { id: 'P1', name: 'Low', arrivalTime: 0, burstTime: 6, priority: 5, colorToken: 'vermilion' },
      { id: 'P2', name: 'High', arrivalTime: 1, burstTime: 2, priority: 1, colorToken: 'cyan' },
    ];
    const nonPreemptive = runSimulation(workload, {
      algorithm: 'priority',
      preemptive: false,
      agingInterval: 0,
    });
    const preemptive = runSimulation(workload, {
      algorithm: 'priority',
      preemptive: true,
      agingInterval: 0,
    });

    expect(nonPreemptive.timeline[0]).toMatchObject({ processId: 'P1', start: 0, end: 6 });
    expect(preemptive.timeline[0]).toMatchObject({ processId: 'P1', start: 0, end: 1, preempted: true });
    expect(preemptive.timeline[1]).toMatchObject({ processId: 'P2', start: 1, end: 3 });
  });

  it('produces explicit IDLE slices when CPU has arrival gaps or delayed first arrival', () => {
    const gapped: ProcessSpec[] = [
      { id: 'P1', name: 'Delayed', arrivalTime: 3, burstTime: 2, priority: 2, colorToken: 'amber' },
      { id: 'P2', name: 'Later', arrivalTime: 9, burstTime: 3, priority: 1, colorToken: 'cobalt' },
    ];
    const res = runSimulation(gapped, { algorithm: 'fcfs' });

    expect(() => assertSimulationInvariants(gapped, res)).not.toThrow();
    expect(res.idleTime).toBe(7); // [0,3) + [5,9)
    expect(res.makespan).toBe(12);
    expect(res.cpuUtilization).toBeCloseTo(41.7, 1);
    expect(res.timeline.filter((s) => s.processId === null)).toHaveLength(2);
  });

  it('handles single-process degenerate workload identically across all algorithms', () => {
    const single: ProcessSpec[] = [
      { id: 'P1', name: 'Solo', arrivalTime: 0, burstTime: 5, priority: 3, colorToken: 'emerald' },
    ];
    for (const algorithm of ALL_ALGORITHMS) {
      const res = runSimulation(single, { algorithm, quantum: 2 });
      expect(res.makespan).toBe(5);
      expect(res.avgWaitingTime).toBe(0);
      expect(res.avgResponseTime).toBe(0);
      expect(res.contextSwitches).toBe(0);
      expect(res.cpuUtilization).toBe(100);
    }
  });
});
