import type { ProcessSpec, SchedulerOptions, SimulationResult } from '../types';
import { executeSchedule } from './engine';

export function runSimulation(
  processes: readonly ProcessSpec[],
  options: SchedulerOptions,
): SimulationResult {
  return executeSchedule(processes, options);
}
