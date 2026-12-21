import { describe, expect, it } from 'vitest';
import { runSimulation } from '../src/core/algorithms';
import { generateSeededWorkload, getPresetById } from '../src/core/presets';
import { assertSimulationInvariants, validateProcesses } from '../src/core/validation';

describe('Deterministic Seeded Workload Generator & Presets', () => {
  it('generates identical workloads for the same seed and distinct ones for different seeds', () => {
    const runA = generateSeededWorkload(202612, 6);
    const runB = generateSeededWorkload(202612, 6);
    const runC = generateSeededWorkload(999999, 6);

    expect(runA).toEqual(runB);
    expect(runA).not.toEqual(runC);
    expect(validateProcesses(runA)).toEqual([]);
  });

  it('falls back to default preset when unknown preset id is requested', () => {
    const fallback = getPresetById('non-existent-preset');
    expect(fallback.id).toBe('convoy');
  });

  it('passes scheduling invariants across 15 random seeds for SRTF and RR', () => {
    for (let seed = 100; seed < 115; seed++) {
      const workload = generateSeededWorkload(seed, 5 + (seed % 4));
      const srtf = runSimulation(workload, { algorithm: 'srtf' });
      const rr = runSimulation(workload, { algorithm: 'rr', quantum: 3 });

      expect(() => assertSimulationInvariants(workload, srtf)).not.toThrow();
      expect(() => assertSimulationInvariants(workload, rr)).not.toThrow();
    }
  });
});
