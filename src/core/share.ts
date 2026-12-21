import {
  PROCESS_COLOR_TOKENS,
  type ProcessColorToken,
  type ProcessSpec,
  type SchedulerOptions,
} from './types';
import {
  isValidAlgorithmId,
  isValidColorToken,
  normalizeSchedulerOptions,
  validateProcesses,
} from './validation';

const SHARE_VERSION = 'v1';

export interface DecodedWorkloadPayload {
  readonly processes: ProcessSpec[];
  readonly options?: SchedulerOptions;
}

function sanitizeName(name: string): string {
  return name.replace(/[|~;:,]/g, ' ').trim().slice(0, 18) || 'Task';
}

export function encodeWorkload(
  processes: readonly ProcessSpec[],
  options?: SchedulerOptions,
): string {
  const opts = options ? normalizeSchedulerOptions(options) : null;
  const optSegment = opts
    ? `${opts.algorithm},${opts.quantum},${opts.preemptive ? 1 : 0},${opts.agingInterval}`
    : '';

  const procSegment = processes
    .map((p) => {
      const colorIdx = PROCESS_COLOR_TOKENS.indexOf(p.colorToken);
      const safeName = encodeURIComponent(sanitizeName(p.name));
      return `${p.id}:${safeName}:${p.arrivalTime}:${p.burstTime}:${p.priority}:${colorIdx >= 0 ? colorIdx : 0}`;
    })
    .join(';');

  return `${SHARE_VERSION}~${optSegment}~${procSegment}`;
}

export function decodeWorkload(rawInput: string): DecodedWorkloadPayload | null {
  try {
    if (typeof rawInput !== 'string') return null;
    const trimmed = rawInput.trim().replace(/^#?workload=/i, '');
    if (!trimmed || trimmed.length > 2048) return null;

    const parts = trimmed.split('~');
    if (parts.length !== 3 || parts[0] !== SHARE_VERSION) {
      return null;
    }

    const optRaw = parts[1] ?? '';
    const procRaw = parts[2] ?? '';
    if (!procRaw) return null;

    let options: SchedulerOptions | undefined;
    if (optRaw.length > 0) {
      const optFields = optRaw.split(',');
      if (optFields.length !== 4) return null;
      const [alg, qStr, preStr, agingStr] = optFields;
      if (!isValidAlgorithmId(alg)) return null;
      const quantum = Number(qStr);
      const agingInterval = Number(agingStr);
      if (
        !Number.isInteger(quantum) ||
        quantum < 1 ||
        quantum > 20 ||
        (preStr !== '0' && preStr !== '1') ||
        !Number.isInteger(agingInterval) ||
        agingInterval < 0 ||
        agingInterval > 20
      ) {
        return null;
      }
      options = {
        algorithm: alg,
        quantum,
        preemptive: preStr === '1',
        agingInterval,
      };
    }

    const procTokens = procRaw.split(';');
    const processes: ProcessSpec[] = [];
    for (const token of procTokens) {
      const fields = token.split(':');
      if (fields.length !== 6) return null;
      const [id, encName, arrStr, burstStr, prioStr, colorStr] = fields;
      if (!id || encName === undefined) return null;

      const arrivalTime = Number(arrStr);
      const burstTime = Number(burstStr);
      const priority = Number(prioStr);
      const colorIdx = Number(colorStr);
      if (!Number.isInteger(colorIdx) || colorIdx < 0 || colorIdx >= PROCESS_COLOR_TOKENS.length) {
        return null;
      }
      const colorToken: ProcessColorToken = PROCESS_COLOR_TOKENS[colorIdx]!;
      if (!isValidColorToken(colorToken)) return null;

      processes.push({
        id,
        name: sanitizeName(decodeURIComponent(encName)),
        arrivalTime,
        burstTime,
        priority,
        colorToken,
      });
    }

    if (validateProcesses(processes).length > 0) {
      return null;
    }

    return options ? { processes, options } : { processes };
  } catch {
    return null;
  }
}
