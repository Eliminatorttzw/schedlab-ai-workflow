import { ALGORITHM_META, type SchedulerAlgorithmId, type SimulationResult } from './types';

export interface CompareSummary {
  readonly leftAlgorithm: SchedulerAlgorithmId;
  readonly rightAlgorithm: SchedulerAlgorithmId;
  readonly leftLabel: string;
  readonly rightLabel: string;
  readonly waitingDelta: number;
  readonly waitingReductionPct: number;
  readonly turnaroundDelta: number;
  readonly responseDelta: number;
  readonly contextSwitchDelta: number;
  readonly fairnessDelta: number;
  readonly fasterWinner: 'left' | 'right' | 'tie';
  readonly headline: string;
}

function roundTo(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function formatStrategyLabel(result: SimulationResult): string {
  const base = ALGORITHM_META[result.options.algorithm].shortLabel;
  if (result.options.algorithm === 'rr') {
    return `${base} (Q=${result.options.quantum})`;
  }
  if (result.options.algorithm === 'priority') {
    if (result.options.agingInterval > 0) {
      return `${base} (Aging=${result.options.agingInterval}t)`;
    }
    return result.options.preemptive ? `${base} (Preempt)` : `${base} (Non-Preempt)`;
  }
  return base;
}

export function summarizeComparison(
  left: SimulationResult,
  right: SimulationResult,
): CompareSummary {
  const leftLabel = formatStrategyLabel(left);
  const rightLabel = formatStrategyLabel(right);

  const waitingDelta = roundTo(right.avgWaitingTime - left.avgWaitingTime, 2);
  const turnaroundDelta = roundTo(right.avgTurnaroundTime - left.avgTurnaroundTime, 2);
  const responseDelta = roundTo(right.avgResponseTime - left.avgResponseTime, 2);
  const contextSwitchDelta = right.contextSwitches - left.contextSwitches;
  const fairnessDelta = roundTo(right.fairnessIndex - left.fairnessIndex, 3);

  let fasterWinner: 'left' | 'right' | 'tie' = 'tie';
  if (right.avgWaitingTime < left.avgWaitingTime) {
    fasterWinner = 'right';
  } else if (left.avgWaitingTime < right.avgWaitingTime) {
    fasterWinner = 'left';
  }

  let waitingReductionPct = 0;
  if (fasterWinner === 'right' && left.avgWaitingTime > 0) {
    waitingReductionPct = roundTo(
      ((left.avgWaitingTime - right.avgWaitingTime) / left.avgWaitingTime) * 100,
      1,
    );
  } else if (fasterWinner === 'left' && right.avgWaitingTime > 0) {
    waitingReductionPct = roundTo(
      ((right.avgWaitingTime - left.avgWaitingTime) / right.avgWaitingTime) * 100,
      1,
    );
  }

  let headline: string;
  if (fasterWinner === 'right') {
    headline = `${rightLabel} 比 ${leftLabel} 平均等待降低 ${waitingReductionPct.toFixed(1)}%（${right.avgWaitingTime.toFixed(2)}t vs ${left.avgWaitingTime.toFixed(2)}t）`;
  } else if (fasterWinner === 'left') {
    headline = `${leftLabel} 比 ${rightLabel} 平均等待降低 ${waitingReductionPct.toFixed(1)}%（${left.avgWaitingTime.toFixed(2)}t vs ${right.avgWaitingTime.toFixed(2)}t）`;
  } else if (Math.abs(fairnessDelta) >= 0.01) {
    const fairerLabel = fairnessDelta > 0 ? rightLabel : leftLabel;
    headline = `${leftLabel} 与 ${rightLabel} 平均等待持平（${left.avgWaitingTime.toFixed(2)}t），但 ${fairerLabel} 公平性显著更优（Jain ${left.fairnessIndex.toFixed(3)} → ${right.fairnessIndex.toFixed(3)}）`;
  } else {
    headline = `${leftLabel} 与 ${rightLabel} 平均等待持平（${left.avgWaitingTime.toFixed(2)}t），上下文切换差值 ${contextSwitchDelta >= 0 ? `+${contextSwitchDelta}` : contextSwitchDelta}`;
  }

  return {
    leftAlgorithm: left.options.algorithm,
    rightAlgorithm: right.options.algorithm,
    leftLabel,
    rightLabel,
    waitingDelta,
    waitingReductionPct,
    turnaroundDelta,
    responseDelta,
    contextSwitchDelta,
    fairnessDelta,
    fasterWinner,
    headline,
  };
}
