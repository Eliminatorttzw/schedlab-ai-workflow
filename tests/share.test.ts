import { describe, expect, it } from 'vitest';
import { getPresetById } from '../src/core/presets';
import { decodeWorkload, encodeWorkload } from '../src/core/share';

describe('URL Hash Workload Share Codec (Untrusted Input Boundary)', () => {
  it('round-trips processes and scheduler options losslessly', () => {
    const preset = getPresetById('starvation');
    const encoded = encodeWorkload(preset.processes, {
      algorithm: 'priority',
      quantum: 3,
      preemptive: true,
      agingInterval: 2,
    });

    const decoded = decodeWorkload(`#workload=${encoded}`);
    expect(decoded).not.toBeNull();
    expect(decoded?.processes).toEqual(preset.processes);
    expect(decoded?.options).toEqual({
      algorithm: 'priority',
      quantum: 3,
      preemptive: true,
      agingInterval: 2,
    });
  });

  it('safely returns null for malformed, truncated, or out-of-bounds payloads', () => {
    const maliciousInputs = [
      '',
      '#workload=',
      'v2~fcfs,2,1,0~P1:A:0:2:1:0',
      'v1~unknown,2,1,0~P1:A:0:2:1:0',
      'v1~rr,999,1,0~P1:A:0:2:1:0',
      'v1~fcfs,2,1,0~P1:A:-1:2:1:0',
      'v1~fcfs,2,1,0~P1:A:0:0:1:0',
      'v1~fcfs,2,1,0~P1:A:0:2:1:99',
      'v1~fcfs,2,1,0~P1:A:0:2:1:0;P1:Dup:1:2:1:1',
      'v1~fcfs,2,1,0~%E0%A4%A',
    ];

    for (const payload of maliciousInputs) {
      expect(decodeWorkload(payload)).toBeNull();
    }
  });

  it('rejects workloads exceeding the 12-process contract limit', () => {
    const thirteen = Array.from({ length: 13 }, (_, idx) => `P${idx + 1}:T${idx}:0:2:1:0`).join(';');
    expect(decodeWorkload(`v1~fcfs,2,1,0~${thirteen}`)).toBeNull();
  });
});
