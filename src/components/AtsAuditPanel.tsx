import { AlertCircle, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import type { AtsAuditReport, ResumeDocument } from '../core/resume/types';

interface AtsAuditPanelProps {
  doc: ResumeDocument;
  report: AtsAuditReport;
}

export function AtsAuditPanel({ doc, report }: AtsAuditPanelProps) {
  const passedCount = report.checks.filter((c) => c.passed).length;

  return (
    <section className="no-print" aria-label="ATS 简历规范体检仪表盘">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span
          className="font-mono-num flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase"
          style={{ color: 'var(--ink-muted)' }}
        >
          <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--color-accent-strong)' }} />
          01 · REAL-TIME ATS COMPLIANCE &amp; QUANTIFICATION AUDIT
        </span>
        <span className="font-mono-num text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          WORDS {doc.wordCount} · BULLETS {doc.bulletCount} · QUANTIFIED{' '}
          {Math.round(report.quantifiedBulletRatio * 100)}%
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total ATS Score (Chamfered Notch Highlight) */}
        <article
          className="relative flex min-h-[126px] flex-col justify-between p-4"
          style={{ backgroundColor: 'var(--surface-card)' }}
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 240 126"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M1 1 H239 V98 L212 125 H1 Z"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="1.8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="flex items-center justify-between">
            <span
              className="font-mono-num text-[10px] font-bold tracking-[0.14em] uppercase"
              style={{ color: 'var(--color-accent-strong)' }}
            >
              ATS SCORE
            </span>
            <span
              className="font-mono-num px-2 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--ink-on-accent)',
              }}
            >
              GRADE {report.grade}
            </span>
          </div>

          <div className="my-1 flex items-baseline gap-2">
            <span className="font-mono-num text-4xl font-bold tracking-tight leading-none">
              {report.totalScore}
            </span>
            <span className="font-mono-num text-xs" style={{ color: 'var(--ink-muted)' }}>
              / 100
            </span>
          </div>

          <div className="flex items-center justify-between pr-5 text-[11px]">
            <span style={{ color: 'var(--ink-secondary)' }}>
              已通过 {passedCount}/{report.checks.length} 项规范
            </span>
            <span className="font-mono-num uppercase" style={{ color: 'var(--ink-muted)' }}>
              PURE TS
            </span>
          </div>
        </article>

        {/* Card 2: 6 Compliance Checkpoints */}
        <article
          className="relative flex min-h-[126px] flex-col justify-between p-4"
          style={{ backgroundColor: 'var(--surface-card)' }}
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 240 126"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M1 1 H239 V98 L212 125 H1 Z"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <span
            className="font-mono-num text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            6 DIMENSION CHECKLIST
          </span>

          <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px]">
            {report.checks.map((c) => (
              <div key={c.id} className="flex items-center gap-1.5 truncate" title={c.detail}>
                {c.passed ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: 'var(--color-accent-strong)' }}
                  />
                )}
                <span className="truncate font-medium" style={{ color: 'var(--ink-primary)' }}>
                  {c.label}
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* Card 3: Detected Tech Keywords */}
        <article
          className="relative flex min-h-[126px] flex-col justify-between p-4"
          style={{ backgroundColor: 'var(--surface-card)' }}
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 240 126"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M1 1 H239 V98 L212 125 H1 Z"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="flex items-center justify-between">
            <span
              className="font-mono-num text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--ink-muted)' }}
            >
              TECH KEYWORDS
            </span>
            <span className="font-mono-num text-[10px] font-bold">
              {report.detectedKeywords.length} HIT
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {report.detectedKeywords.length > 0 ? (
              <>
                {report.detectedKeywords.slice(0, 7).map((kw) => (
                  <span
                    key={kw}
                    className="font-mono-num border px-1.5 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: 'var(--surface-bone)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {kw}
                  </span>
                ))}
                {report.detectedKeywords.length > 7 && (
                  <span
                    className="font-mono-num border px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: 'var(--surface-inverse)',
                      borderColor: 'var(--surface-inverse)',
                      color: 'var(--ink-inverse)',
                    }}
                    title={report.detectedKeywords.slice(7).join(', ')}
                  >
                    +{report.detectedKeywords.length - 7}
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                暂未检测到主流技术栈词条
              </span>
            )}
          </div>
        </article>

        {/* Card 4: Actionable Suggestions */}
        <article
          className="relative flex min-h-[126px] flex-col justify-between p-4"
          style={{ backgroundColor: 'var(--surface-card)' }}
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 240 126"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M1 1 H239 V98 L212 125 H1 Z"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <span
            className="font-mono-num flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            <Sparkles className="h-3 w-3" style={{ color: 'var(--color-accent-strong)' }} />
            AUDIT FEEDBACK
          </span>

          <ul className="mt-1.5 space-y-1 text-[11px] leading-snug">
            {report.suggestions.slice(0, 2).map((tip, idx) => (
              <li key={idx} className="line-clamp-2" style={{ color: 'var(--ink-secondary)' }}>
                • {tip}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
