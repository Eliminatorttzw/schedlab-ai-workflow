import { describe, expect, it } from 'vitest';
import { getPresetById, RESUME_PRESETS } from '../src/core/resume/presets';
import { isValidTemplateId, RESUME_TEMPLATE_META } from '../src/core/resume/types';

describe('Resume Presets & Template Metadata', () => {
  it('provides 3 distinct valid presets and falls back safely on unknown id', () => {
    expect(RESUME_PRESETS).toHaveLength(3);
    for (const p of RESUME_PRESETS) {
      expect(isValidTemplateId(p.template)).toBe(true);
      expect(RESUME_TEMPLATE_META[p.template].label.length).toBeGreaterThan(0);
    }
    expect(getPresetById('does-not-exist').id).toBe('frontend-intern');
    expect(isValidTemplateId('invalid')).toBe(false);
  });
});
