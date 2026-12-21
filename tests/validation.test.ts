import { describe, expect, it } from 'vitest';
import { getPresetById } from '../src/core/presets';
import type { ProcessSpec } from '../src/core/types';
import { normalizeSchedulerOptions, validateProcesses } from '../src/core/validation';

describe('Workload Validation & Option Normalization', () => {
  it('accepts valid preset workloads with zero errors', () => {
    const preset = getPresetById('convoy');
    expect(validateProcesses(preset.processes)).toEqual([]);
  });

  it('rejects empty, oversized, duplicate-id, and out-of-range workloads', () => {
    expect(validateProcesses([])).toHaveLength(1);

    const dup: ProcessSpec[] = [
      { id: 'P1', name: 'A', arrivalTime: 0, burstTime: 3, priority: 2, colorToken: 'vermilion' },
      { id: 'P1', name: 'B', arrivalTime: 1, burstTime: 2, priority: 3, colorToken: 'cyan' },
    ];
    expect(validateProcesses(dup).some((e) => e.includes('Duplicate'))).toBe(true);

    const invalidBounds: ProcessSpec[] = [
      { id: 'BAD ID', name: 'Bad', arrivalTime: -1, burstTime: 0, priority: 15, colorToken: 'vermilion' },
    ];
    const errs = validateProcesses(invalidBounds);
    expect(errs.length).toBeGreaterThanOrEqual(4);
  });

  it('clamps quantum and agingInterval and rejects unsupported algorithms', () => {
    expect(normalizeSchedulerOptions({ algorithm: 'rr', quantum: 0, agingInterval: -5 })).toEqual({
      algorithm: 'rr',
      quantum: 1,
      preemptive: true,
      agingInterval: 0,
    });

    expect(normalizeSchedulerOptions({ algorithm: 'priority', quantum: 99, agingInterval: 50, preemptive: false })).toEqual({
      algorithm: 'priority',
      quantum: 20,
      preemptive: false,
      agingInterval: 20,
    });

    expect(() =>
      normalizeSchedulerOptions({ algorithm: 'invalid' as never }),
    ).toThrow(/Unsupported scheduler algorithm/);
  });
});
