import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('FolioMark UI Security, Print & Theme Contract Guards', () => {
  it('enforces zero dangerouslySetInnerHTML across ResumePreviewPaper', () => {
    const preview = readFileSync(
      resolve(process.cwd(), 'src/components/ResumePreviewPaper.tsx'),
      'utf8',
    );
    expect(preview).not.toContain('dangerouslySetInnerHTML');
    expect(preview).toContain('renderTokens');
  });

  it('defines @media print A4 isolation and 4 inverse token blocks in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('@media print');
    expect(css).toContain('#resume-paper-sheet');
    expect((css.match(/--surface-inverse:/g) ?? []).length).toBeGreaterThanOrEqual(4);
    expect((css.match(/--ink-inverse:/g) ?? []).length).toBeGreaterThanOrEqual(4);
  });
});
