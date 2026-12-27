import { Eye } from 'lucide-react';
import {
  RESUME_TEMPLATE_META,
  type InlineToken,
  type ResumeDocument,
  type ResumeTemplateId,
} from '../core/resume/types';

interface ResumePreviewPaperProps {
  doc: ResumeDocument;
  template: ResumeTemplateId;
}

/**
 * Pure React InlineToken renderer — strictly pure React elements to guarantee XSS safety.
 */
function renderTokens(tokens: readonly InlineToken[], compact: boolean) {
  return tokens.map((token, idx) => {
    switch (token.kind) {
      case 'strong':
        return (
          <strong key={idx} className="font-semibold text-neutral-950">
            {token.text}
          </strong>
        );
      case 'code':
        return (
          <code
            key={idx}
            className={`font-mono-num mx-0.5 rounded-xs border border-neutral-300 bg-neutral-100 px-1 py-0.2 text-neutral-900 ${
              compact ? 'text-[10.5px]' : 'text-[11px]'
            }`}
          >
            {token.text}
          </code>
        );
      case 'link':
        return (
          <a
            key={idx}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-neutral-400 underline-offset-2 hover:text-orange-700"
          >
            {token.text}
          </a>
        );
      default:
        return <span key={idx}>{token.text}</span>;
    }
  });
}

export function ResumePreviewPaper({ doc, template }: ResumePreviewPaperProps) {
  const isAcademic = template === 'classic-academic';
  const isCompact = template === 'tech-compact';
  const tplMeta = RESUME_TEMPLATE_META[template];

  return (
    <section
      className="flex flex-col border"
      style={{
        backgroundColor: 'var(--surface-bone)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Preview Frame Header (Hidden on Print) */}
      <div
        className="no-print flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4" style={{ color: 'var(--color-accent-strong)' }} />
          <span
            className="font-mono-num text-[11px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            03 · PRINT-TRUE A4 RESUME PREVIEW
          </span>
        </div>
        <span className="font-mono-num text-[10.5px] font-semibold uppercase" style={{ color: 'var(--ink-secondary)' }}>
          TEMPLATE: {tplMeta.label} ({tplMeta.shortLabel})
        </span>
      </div>

      {/* Print-True White A4 Paper Canvas */}
      <div className="flex-1 overflow-auto p-4 sm:p-5">
        <article
          id="resume-paper-sheet"
          className={`mx-auto min-h-[760px] w-full max-w-[794px] border border-neutral-300 bg-white text-neutral-900 ${
            isCompact ? 'p-6 text-[12px] leading-[1.48]' : 'p-8 text-[13px] leading-[1.6]'
          }`}
        >
          {/* Resume Header */}
          <header
            className={`pb-3.5 ${
              isAcademic
                ? 'border-b-2 border-double border-neutral-800 text-center'
                : isCompact
                  ? 'border-b-2 border-neutral-900'
                  : 'border-b-2 border-[#ff6d1f]'
            }`}
          >
            <h1
              className={
                isAcademic
                  ? 'font-display-serif text-3xl font-bold tracking-wide text-neutral-950'
                  : isCompact
                    ? 'font-display-sans text-3xl font-extrabold tracking-tight uppercase text-neutral-950'
                    : 'text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl'
              }
            >
              {doc.name}
            </h1>

            {doc.headline && (
              <p
                className={`mt-1 font-medium text-neutral-700 ${
                  isCompact ? 'text-[12px]' : 'text-[13px]'
                }`}
              >
                {doc.headline}
              </p>
            )}

            {doc.contacts.length > 0 && (
              <div
                className={`font-mono-num mt-2.5 flex flex-wrap gap-1.5 text-[10.5px] text-neutral-700 ${
                  isAcademic ? 'justify-center' : 'justify-start'
                }`}
              >
                {doc.contacts.map((contact, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center border border-neutral-200 bg-neutral-50 px-2 py-0.5"
                  >
                    {contact}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Resume Body Sections */}
          <div className={isCompact ? 'mt-4 space-y-3.5' : 'mt-5 space-y-5'}>
            {doc.sections.length === 0 ? (
              <p className="py-12 text-center text-sm text-neutral-400">
                在左侧使用 <code>## 分节标题</code> 与 <code>### 条目 | 角色 | 时间</code> 开始编写你的简历…
              </p>
            ) : (
              doc.sections.map((section, secIdx) => (
                <section key={`${section.heading}-${secIdx}`}>
                  {/* Section Heading */}
                  <div
                    className={`mb-2 flex items-baseline justify-between ${
                      isAcademic
                        ? 'border-b border-neutral-800 pb-1'
                        : isCompact
                          ? 'border-l-4 border-neutral-900 bg-neutral-100 px-2.5 py-1'
                          : 'border-b border-neutral-200 pb-1'
                    }`}
                  >
                    <h2
                      className={
                        isAcademic
                          ? 'text-[14px] font-bold tracking-wider text-neutral-950'
                          : isCompact
                            ? 'font-mono-num text-[11.5px] font-bold tracking-wider uppercase text-neutral-950'
                            : 'flex items-baseline gap-2 text-[14px] font-bold text-neutral-950'
                      }
                    >
                      {!isAcademic && !isCompact && (
                        <span className="font-mono-num text-[11px] font-bold text-[#c2410c]">
                          0{secIdx + 1} /
                        </span>
                      )}
                      <span>{section.heading}</span>
                    </h2>
                  </div>

                  {/* Entries */}
                  {section.entries.length > 0 && (
                    <div className={isCompact ? 'space-y-2.5' : 'space-y-3.5'}>
                      {section.entries.map((entry, entryIdx) => (
                        <div key={`${entry.title}-${entryIdx}`}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex flex-wrap items-baseline gap-x-2">
                              <h3 className="font-bold text-neutral-950">{entry.title}</h3>
                              {entry.subtitle && (
                                <span className="text-[12px] font-medium text-neutral-600">
                                  · {entry.subtitle}
                                </span>
                              )}
                            </div>
                            {entry.period && (
                              <span className="font-mono-num text-[11px] font-medium text-neutral-500">
                                {entry.period}
                              </span>
                            )}
                          </div>

                          {entry.bullets.length > 0 && (
                            <ul className={`mt-1 list-disc pl-4 ${isCompact ? 'space-y-0.5' : 'space-y-1'}`}>
                              {entry.bullets.map((tokens, bIdx) => (
                                <li key={bIdx} className="text-neutral-800">
                                  {renderTokens(tokens, isCompact)}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Standalone Paragraphs / Skills List */}
                  {section.paragraphs.length > 0 && (
                    <ul className={`mt-1.5 list-disc pl-4 ${isCompact ? 'space-y-0.5' : 'space-y-1'}`}>
                      {section.paragraphs.map((tokens, pIdx) => (
                        <li key={pIdx} className="text-neutral-800">
                          {renderTokens(tokens, isCompact)}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
