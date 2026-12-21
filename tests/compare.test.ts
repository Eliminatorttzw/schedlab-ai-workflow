import { describe, expect, it } from 'vitest';
import { runSimulation } from '../src/core/algorithms';
import { formatStrategyLabel, summarizeComparison } from '../src/core/compare';
import { getPresetById } from '../src/core/presets';

describe('Dual-Strategy Race Comparator', () => {
  it('computes waiting reduction percentage when SRTF beats FCFS on Convoy preset', () => {
    const convoy = getPresetById('convoy').processes;
    const left = runSimulation(convoy, { algorithm: 'fcfs' });
    const right = runSimulation(convoy, { algorithm: 'srtf' });
    const summary = summarizeComparison(left, right);

    expect(summary.fasterWinner).toBe('right');
    expect(summary.waitingDelta).toBeLessThan(0);
    expect(summary.waitingReductionPct).toBeGreaterThan(40);
    expect(summary.headline).toContain('SRTF');
    expect(summary.headline).toContain('FCFS');
  });

  it('detects left winner when baseline strategy beats challenger on avgWaitingTime', () => {
    const convoy = getPresetById('convoy').processes;
    const left = runSimulation(convoy, { algorithm: 'srtf' });
    const right = runSimulation(convoy, { algorithm: 'fcfs' });
    const summary = summarizeComparison(left, right);

    expect(summary.fasterWinner).toBe('left');
    expect(summary.waitingDelta).toBeGreaterThan(0);
    expect(summary.waitingReductionPct).toBeGreaterThan(40);
  });

  it('highlights fairness improvement when equal-burst workloads tie on avgWaitingTime', () => {
    const trap = getPresetById('starvation').processes;
    const left = runSimulation(trap, { algorithm: 'priority', preemptive: true, agingInterval: 0 });
    const right = runSimulation(trap, { algorithm: 'priority', preemptive: true, agingInterval: 2 });
    const summary = summarizeComparison(left, right);

    expect(formatStrategyLabel(left)).toBe('PRIORITY (Preempt)');
    expect(formatStrategyLabel(right)).toBe('PRIORITY (Aging=2t)');
    expect(summary.fasterWinner).toBe('tie');
    expect(summary.fairnessDelta).toBeGreaterThan(0.1);
    expect(summary.headline).toContain('公平性显著更优');
  });

  it('reports tie when both strategies produce identical average waiting time', () => {
    const convoy = getPresetById('convoy').processes;
    const a = runSimulation(convoy, { algorithm: 'rr', quantum: 2 });
    const b = runSimulation(convoy, { algorithm: 'rr', quantum: 2 });
    const summary = summarizeComparison(a, b);

    expect(formatStrategyLabel(a)).toBe('RR (Q=2)');
    expect(summary.fasterWinner).toBe('tie');
    expect(summary.waitingDelta).toBe(0);
    expect(summary.waitingReductionPct).toBe(0);
  });
});
