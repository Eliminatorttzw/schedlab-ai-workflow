import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dices } from 'lucide-react';
import { runSimulation } from './core/algorithms';
import { summarizeComparison } from './core/compare';
import { generateSeededWorkload, getPresetById, PRESET_WORKLOADS } from './core/presets';
import { decodeWorkload, encodeWorkload } from './core/share';
import type { ProcessSpec, SchedulerOptions } from './core/types';
import { ControlDeck } from './components/ControlDeck';
import { GanttOscilloscope } from './components/GanttOscilloscope';
import { HeaderBar, type PaletteId, type WorkspaceMode } from './components/HeaderBar';
import { NotchMetricsGrid } from './components/NotchMetricsGrid';
import { RaceCompareBanner } from './components/RaceCompareBanner';
import { WorkloadTable } from './components/WorkloadTable';

function loadInitialState() {
  const defaultPreset = getPresetById('convoy');
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  const decoded = hash ? decodeWorkload(hash) : null;

  if (decoded) {
    return {
      presetId: null as string | null,
      processes: decoded.processes,
      primaryOptions: decoded.options ?? defaultPreset.recommendedRight,
      leftOptions: defaultPreset.recommendedLeft,
      rightOptions: decoded.options ?? defaultPreset.recommendedRight,
    };
  }

  return {
    presetId: defaultPreset.id as string | null,
    processes: [...defaultPreset.processes],
    primaryOptions: defaultPreset.recommendedRight,
    leftOptions: defaultPreset.recommendedLeft,
    rightOptions: defaultPreset.recommendedRight,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [mode, setMode] = useState<WorkspaceMode>('single');
  const [palette, setPalette] = useState<PaletteId>('swiss-vermilion');
  const [darkMode, setDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const [activePresetId, setActivePresetId] = useState<string | null>(initial.presetId);
  const [seed, setSeed] = useState<number>(2026);
  const [processes, setProcesses] = useState<ProcessSpec[]>(initial.processes);

  const [options, setOptions] = useState<SchedulerOptions>(initial.primaryOptions);
  const [leftOptions, setLeftOptions] = useState<SchedulerOptions>(initial.leftOptions);
  const [rightOptions, setRightOptions] = useState<SchedulerOptions>(initial.rightOptions);

  const singleResult = useMemo(() => runSimulation(processes, options), [processes, options]);
  const leftResult = useMemo(() => runSimulation(processes, leftOptions), [processes, leftOptions]);
  const rightResult = useMemo(
    () => runSimulation(processes, rightOptions),
    [processes, rightOptions],
  );
  const compareSummary = useMemo(
    () => summarizeComparison(leftResult, rightResult),
    [leftResult, rightResult],
  );

  const activeMaxTick =
    mode === 'compare'
      ? Math.max(leftResult.makespan, rightResult.makespan)
      : singleResult.makespan;

  const [currentTick, setCurrentTick] = useState<number>(() => singleResult.makespan);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(520);

  // Sync palette and dark class onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', palette);
    root.classList.toggle('dark', darkMode);
  }, [palette, darkMode]);

  // Listen to same-tab URL hash changes (#workload=...)
  useEffect(() => {
    const onHashChange = () => {
      const decoded = decodeWorkload(window.location.hash);
      if (!decoded) return;
      setActivePresetId(null);
      setProcesses(decoded.processes);
      if (decoded.options) {
        setOptions(decoded.options);
        setRightOptions(decoded.options);
      }
      const nextSim = runSimulation(decoded.processes, decoded.options ?? options);
      setCurrentTick(nextSim.makespan);
      setIsPlaying(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [options]);

  // Preserve current inspection tick when tweaking options; only clamp if exceeds new makespan
  useEffect(() => {
    setCurrentTick((prev) => Math.min(prev, activeMaxTick));
    setIsPlaying(false);
  }, [activeMaxTick]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTick((prev) => {
        if (prev >= activeMaxTick) {
          setIsPlaying(false);
          return activeMaxTick;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speedMs, activeMaxTick]);

  // Keyboard shortcuts: Space / Left / Right
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setCurrentTick((prev) => (prev >= activeMaxTick ? 0 : prev));
        setIsPlaying((playing) => !playing);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentTick((prev) => Math.min(activeMaxTick, prev + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentTick((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMaxTick]);

  const handleSelectPreset = (presetId: string) => {
    const preset = getPresetById(presetId);
    const nextProcesses = [...preset.processes];
    setActivePresetId(preset.id);
    setProcesses(nextProcesses);
    setOptions(preset.recommendedRight);
    setLeftOptions(preset.recommendedLeft);
    setRightOptions(preset.recommendedRight);
    const nextMax =
      mode === 'compare'
        ? Math.max(
            runSimulation(nextProcesses, preset.recommendedLeft).makespan,
            runSimulation(nextProcesses, preset.recommendedRight).makespan,
          )
        : runSimulation(nextProcesses, preset.recommendedRight).makespan;
    setCurrentTick(nextMax);
    setIsPlaying(false);
  };

  const handleGenerateSeeded = () => {
    const nextSeed = seed + 37;
    const nextProcesses = generateSeededWorkload(nextSeed, 6);
    setSeed(nextSeed);
    setActivePresetId(null);
    setProcesses(nextProcesses);
    const nextSim = runSimulation(nextProcesses, mode === 'compare' ? rightOptions : options);
    setCurrentTick(nextSim.makespan);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (!isPlaying && currentTick >= activeMaxTick) {
      setCurrentTick(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleCopyShareLink = useCallback(() => {
    const activeOpts = mode === 'compare' ? rightOptions : options;
    const encoded = encodeWorkload(processes, activeOpts);
    const nextHash = `#workload=${encoded}`;
    window.history.replaceState(null, '', nextHash);
    const fullUrl = `${window.location.origin}${window.location.pathname}${nextHash}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, [mode, options, rightOptions, processes]);

  return (
    <div className="topo-backdrop min-h-screen">
      <HeaderBar
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setIsPlaying(false);
        }}
        palette={palette}
        onTogglePalette={() =>
          setPalette((p) => (p === 'swiss-vermilion' ? 'cyber-cyan' : 'swiss-vermilion'))
        }
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onCopyShareLink={handleCopyShareLink}
        copied={copied}
        compareAvailable={true}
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

        {mode === 'single' ? (
          <>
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
              result={singleResult}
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

            <NotchMetricsGrid result={singleResult} />
          </>
        ) : (
          <>
            <RaceCompareBanner
              summary={compareSummary}
              leftResult={leftResult}
              rightResult={rightResult}
              currentTick={currentTick}
              maxTick={activeMaxTick}
              onTickChange={(t) => {
                setIsPlaying(false);
                setCurrentTick(t);
              }}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              speedMs={speedMs}
              onSpeedChange={setSpeedMs}
            />

            {/* Shared Full-Width Workload Preset Bar so Track A & Track B align horizontally */}
            <section
              className="flex flex-wrap items-center justify-between gap-2 border px-4 py-2.5"
              style={{
                backgroundColor: 'var(--surface-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="font-mono-num mr-1 text-[10px] font-semibold tracking-[0.14em] uppercase"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  SHARED PRESETS
                </span>
                {PRESET_WORKLOADS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className="cursor-pointer border px-2.5 py-1 text-xs font-medium"
                      style={
                        isSelected
                          ? {
                              backgroundColor: 'var(--surface-inverse)',
                              color: 'var(--ink-inverse)',
                              borderColor: 'var(--surface-inverse)',
                            }
                          : {
                              backgroundColor: 'var(--surface-bone)',
                              color: 'var(--ink-primary)',
                              borderColor: 'var(--border-subtle)',
                            }
                      }
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleGenerateSeeded}
                className="font-mono-num flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold hover:opacity-90"
                style={{
                  backgroundColor: 'var(--surface-paper)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Dices className="h-3.5 w-3.5" strokeWidth={1.85} />
                <span>随机种子 #{seed}</span>
              </button>
            </section>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-3">
                <ControlDeck
                  label="STRATEGY A · 基准策略"
                  options={leftOptions}
                  onOptionsChange={setLeftOptions}
                  activePresetId={activePresetId}
                  compact={true}
                />
                <GanttOscilloscope
                  title="TRACK A · BASELINE OSCILLOSCOPE"
                  processes={processes}
                  result={leftResult}
                  currentTick={currentTick}
                  maxTick={activeMaxTick}
                  onTickChange={(t) => {
                    setIsPlaying(false);
                    setCurrentTick(t);
                  }}
                  showPlaybackBar={false}
                />
              </div>

              <div className="flex flex-col gap-3">
                <ControlDeck
                  label="STRATEGY B · 挑战策略"
                  options={rightOptions}
                  onOptionsChange={setRightOptions}
                  activePresetId={activePresetId}
                  compact={true}
                />
                <GanttOscilloscope
                  title="TRACK B · CHALLENGER OSCILLOSCOPE"
                  processes={processes}
                  result={rightResult}
                  currentTick={currentTick}
                  maxTick={activeMaxTick}
                  onTickChange={(t) => {
                    setIsPlaying(false);
                    setCurrentTick(t);
                  }}
                  showPlaybackBar={false}
                />
              </div>
            </div>
          </>
        )}

        <WorkloadTable
          processes={processes}
          metrics={mode === 'compare' ? rightResult.processMetrics : singleResult.processMetrics}
          onChange={(next) => {
            setActivePresetId(null);
            setProcesses(next);
          }}
        />
      </main>
    </div>
  );
}
