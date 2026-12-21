import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('UI Theme & Contrast Contract Regression Guards (v1.1.0)', () => {
  it('defines dedicated --surface-inverse and --ink-inverse tokens across light and dark palettes', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    const inverseDecls = css.match(/--surface-inverse:/g) ?? [];
    const inkInverseDecls = css.match(/--ink-inverse:/g) ?? [];
    // Must be defined for all 4 theme/palette blocks (light vermilion, light cyan, dark vermilion, dark cyan)
    expect(inverseDecls.length).toBeGreaterThanOrEqual(4);
    expect(inkInverseDecls.length).toBeGreaterThanOrEqual(4);
  });

  it('prevents whole-button low opacity regression on future Gantt slices', () => {
    const gantt = readFileSync(
      resolve(process.cwd(), 'src/components/GanttOscilloscope.tsx'),
      'utf8',
    );
    expect(gantt).not.toContain('opacity: isFuture ? 0.24');
    expect(gantt).toContain('inset 0 3px 0');
  });

  it('uses inverse semantic tokens instead of fixed --surface-dark for selected preset chips', () => {
    const deck = readFileSync(resolve(process.cwd(), 'src/components/ControlDeck.tsx'), 'utf8');
    expect(deck).toContain('var(--surface-inverse)');
    expect(deck).toContain('var(--ink-inverse)');
  });
});
