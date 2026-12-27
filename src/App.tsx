import { useCallback, useEffect, useMemo, useState } from 'react';
import { auditResume } from './core/resume/ats';
import { parseResumeMarkdown } from './core/resume/parser';
import { getPresetById } from './core/resume/presets';
import { decodeResumeShare, encodeResumeShare } from './core/resume/share';
import type { ResumeTemplateId } from './core/resume/types';
import { AtsAuditPanel } from './components/AtsAuditPanel';
import { HeaderBar, type PaletteId } from './components/HeaderBar';
import { MarkdownEditorPane } from './components/MarkdownEditorPane';
import { ResumePreviewPaper } from './components/ResumePreviewPaper';

const DRAFT_STORAGE_KEY = 'foliomark:draft:v1';

interface InitialResumeState {
  markdown: string;
  template: ResumeTemplateId;
  presetId: string | null;
}

function loadInitialState(): InitialResumeState {
  const defaultPreset = getPresetById('frontend-intern');

  if (typeof window !== 'undefined') {
    const hash = window.location.hash;
    if (hash) {
      const decoded = decodeResumeShare(hash);
      if (decoded) {
        return {
          markdown: decoded.markdown,
          template: decoded.template,
          presetId: null,
        };
      }
    }

    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<InitialResumeState>;
        if (typeof parsed.markdown === 'string' && parsed.markdown.trim().length > 0) {
          return {
            markdown: parsed.markdown,
            template: parsed.template ?? defaultPreset.template,
            presetId: parsed.presetId ?? null,
          };
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  return {
    markdown: defaultPreset.markdown,
    template: defaultPreset.template,
    presetId: defaultPreset.id,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [palette, setPalette] = useState<PaletteId>('swiss-vermilion');
  const [darkMode, setDarkMode] = useState(false);
  const [template, setTemplate] = useState<ResumeTemplateId>(initial.template);
  const [activePresetId, setActivePresetId] = useState<string | null>(initial.presetId);
  const [markdown, setMarkdown] = useState<string>(initial.markdown);
  const [copied, setCopied] = useState(false);
  const [lastSavedText, setLastSavedText] = useState('AUTO-SAVED LOCAL');

  // Single-pass pure TS parse + ATS audit
  const parsedDoc = useMemo(() => parseResumeMarkdown(markdown), [markdown]);
  const auditReport = useMemo(() => auditResume(parsedDoc), [parsedDoc]);

  // Sync palette & dark mode onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', palette);
    root.classList.toggle('dark', darkMode);
  }, [palette, darkMode]);

  // Persist draft automatically to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ markdown, template, presetId: activePresetId }),
      );
      setLastSavedText('DRAFT SAVED');
    } catch {
      setLastSavedText('MEMORY ONLY');
    }
  }, [markdown, template, activePresetId]);

  // Listen to same-tab #resume=... hash changes
  useEffect(() => {
    const onHashChange = () => {
      const decoded = decodeResumeShare(window.location.hash);
      if (!decoded) return;
      setMarkdown(decoded.markdown);
      setTemplate(decoded.template);
      setActivePresetId(null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectPreset = (presetId: string) => {
    const preset = getPresetById(presetId);
    setActivePresetId(preset.id);
    setTemplate(preset.template);
    setMarkdown(preset.markdown);
  };

  const handleResetCurrent = () => {
    const preset = getPresetById(activePresetId ?? 'frontend-intern');
    setActivePresetId(preset.id);
    setTemplate(preset.template);
    setMarkdown(preset.markdown);
  };

  const handleExportMarkdown = useCallback(() => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${parsedDoc.name || 'resume'}-foliomark.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [markdown, parsedDoc.name]);

  const handleCopyShareLink = useCallback(() => {
    const encoded = encodeResumeShare(markdown, template);
    const nextHash = `#resume=${encoded}`;
    window.history.replaceState(null, '', nextHash);
    const fullUrl = `${window.location.origin}${window.location.pathname}${nextHash}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, [markdown, template]);

  const handlePrintPdf = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="topo-backdrop min-h-screen">
      <HeaderBar
        template={template}
        onTemplateChange={setTemplate}
        palette={palette}
        onTogglePalette={() =>
          setPalette((p) => (p === 'swiss-vermilion' ? 'cyber-cyan' : 'swiss-vermilion'))
        }
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onExportMarkdown={handleExportMarkdown}
        onCopyShareLink={handleCopyShareLink}
        copied={copied}
        onPrintPdf={handlePrintPdf}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        {/* Compact Editorial Hero Banner */}
        <div
          className="no-print flex flex-wrap items-end justify-between gap-3 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p
              className="font-mono-num text-[10px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: 'var(--color-accent-strong)' }}
            >
              CONTRACT-DRIVEN PRACTICAL TOOL · ZERO-XSS MARKDOWN RESUME ENGINE
            </p>
            <h1 className="mt-1 flex flex-wrap items-baseline gap-x-2.5 leading-none">
              <span className="font-display-sans text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
                MARKDOWN
              </span>
              <span
                className="font-display-serif text-3xl italic sm:text-4xl"
                style={{ color: 'var(--color-accent-strong)' }}
              >
                Resume
              </span>
              <span className="font-display-sans text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
                &amp; ATS STUDIO
              </span>
            </h1>
          </div>
          <p className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            LOCAL DRAFT AUTO-SAVE · ONE-CLICK A4 PRINT PDF
          </p>
        </div>

        <AtsAuditPanel doc={parsedDoc} report={auditReport} />

        {/* Dual-Column Workspace: Left Markdown Editor + Right Print-True A4 Preview */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <MarkdownEditorPane
            markdown={markdown}
            onChange={(next) => {
              setActivePresetId(null);
              setMarkdown(next);
            }}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onResetCurrent={handleResetCurrent}
            lastSavedText={lastSavedText}
          />

          <ResumePreviewPaper doc={parsedDoc} template={template} />
        </div>
      </main>
    </div>
  );
}
