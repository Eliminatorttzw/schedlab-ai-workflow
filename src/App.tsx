import { useEffect, useMemo, useState } from 'react';
import { runSimulation } from './core/algorithms';
import { generateSeededWorkload, getPresetById } from './core/presets';
import type { ProcessSpec, SchedulerOptions } from './core/types';
import { ControlDeck } from './components/ControlDeck';
import { GanttOscilloscope } from './components/GanttOscilloscope';
import { HeaderBar, type PaletteId, type WorkspaceMode } from './components/HeaderBar';
import { NotchMetricsGrid } from './components/NotchMetricsGrid';
import { WorkloadTable } from './components/WorkloadTable';

export default function App() {
  const defaultPreset = getPresetById('convoy');
  const [mode, setMode] = useState<WorkspaceMode>('single');
  const [palette, setPalette] = useState<PaletteId>('swiss-vermilion');
  const [darkMode, setDarkMode] = useState(false);

  const [activePresetId, setActivePresetId] = useState<string | null>(defaultPreset.id);
  const [seed, setSeed] = useState<number>(2026);
  const [processes, setProcesses] = useState<ProcessSpec[]>([...defaultPreset.processes]);
  const [options, setOptions] = useState<SchedulerOptions>({
    algorithm: 'srtf',
    quantum: 2,
    preemptive: true,
    agingInterval: 0,
  });

  const result = useMemo(() => runSimulation(processes, options), [processes, options]);
  const [currentTick, setCurrentTick] = useState<number>(() => result.makespan);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(520);

  // Sync palette and dark class onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', palette);
    root.classList.toggle('dark', darkMode);
  }, [palette, darkMode]);

  // Preserve current inspection tick when tweaking options; only clamp if exceeds new makespan
  useEffect(() => {
    setCurrentTick((prev) => Math.min(prev, result.makespan));
    setIsPlaying(false);
  }, [result.makespan]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTick((prev) => {
        if (prev >= result.makespan) {
          setIsPlaying(false);
          return result.makespan;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speedMs, result.makespan]);

  // Keyboard shortcuts: Space / Left / Right
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setCurrentTick((prev) => (prev >= result.makespan ? 0 : prev));
        setIsPlaying((playing) => !playing);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentTick((prev) => Math.min(result.makespan, prev + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentTick((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [result.makespan]);

  const handleSelectPreset = (presetId: string) => {
    const preset = getPresetById(presetId);
    const nextProcesses = [...preset.processes];
    const nextOptions = preset.recommendedRight;
    const nextRes = runSimulation(nextProcesses, nextOptions);
    setActivePresetId(preset.id);
    setProcesses(nextProcesses);
    setOptions(nextOptions);
    setCurrentTick(nextRes.makespan);
    setIsPlaying(false);
  };

  const handleGenerateSeeded = () => {
    const nextSeed = seed + 37;
    setSeed(nextSeed);
    setActivePresetId(null);
    setProcesses(generateSeededWorkload(nextSeed, 6));
  };

  const handleTogglePlay = () => {
    if (!isPlaying && currentTick >= result.makespan) {
      setCurrentTick(0);
    }
    setIsPlaying((prev) => !prev);
  };

  return (
    <div className="topo-backdrop min-h-screen">
      <HeaderBar
        mode={mode}
        onModeChange={setMode}
        palette={palette}
        onTogglePalette={() =>
          setPalette((p) => (p === 'swiss-vermilion' ? 'cyber-cyan' : 'swiss-vermilion'))
        }
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        compareAvailable={false}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        {/* Compact Editorial Hero Banner */}
        <div
          className="flex flex-wrap items-end justify-between gap-3 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p
              className="font-mono-num text-[10px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: 'var(--color-accent-strong)' }}
            >
              CONTRACT-DRIVEN SIMULATION · DETERMINISTIC CORE ENGINE
            </p>
            <h1 className="mt-1 flex flex-wrap items-baseline gap-x-2.5 leading-none">
              <span className="font-display-sans text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
                CPU PROCESS
              </span>
              <span
                className="font-display-serif text-3xl italic sm:text-4xl"
                style={{ color: 'var(--color-accent-strong)' }}
              >
                Scheduling
              </span>
              <span className="font-display-sans text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
                OSCILLOSCOPE
              </span>
            </h1>
          </div>
          <p className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            SHORTCUTS: [SPACE] PLAY · [←/→] STEP TICK
          </p>
        </div>

        <ControlDeck
          options={options}
          onOptionsChange={setOptions}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          seed={seed}
          onGenerateSeeded={handleGenerateSeeded}
        />

        <GanttOscilloscope
          processes={processes}
          result={result}
          currentTick={currentTick}
          onTickChange={(t) => {
            setIsPlaying(false);
            setCurrentTick(t);
          }}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          speedMs={speedMs}
          onSpeedChange={setSpeedMs}
        />

        <NotchMetricsGrid result={result} />

        <WorkloadTable
          processes={processes}
          metrics={result.processMetrics}
          onChange={(next) => {
            setActivePresetId(null);
            setProcesses(next);
          }}
        />
      </main>
    </div>
  );
}
