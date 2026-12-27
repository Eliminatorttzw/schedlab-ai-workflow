import { describe, expect, it } from 'vitest';
import { getPresetById } from '../src/core/resume/presets';
import { decodeResumeShare, encodeResumeShare } from '../src/core/resume/share';

describe('URL Hash Resume Share Codec (Untrusted External Input Boundary)', () => {
  it('round-trips Chinese Markdown resumes and template IDs losslessly', () => {
    const preset = getPresetById('academic-grad');
    const encoded = encodeResumeShare(preset.markdown, 'classic-academic');
    const decoded = decodeResumeShare(`#resume=${encoded}`);

    expect(decoded).not.toBeNull();
    expect(decoded?.template).toBe('classic-academic');
    expect(decoded?.markdown).toBe(preset.markdown);
  });

  it('safely returns null on truncated, unknown-version, unknown-template, or invalid UTF-8 payloads', () => {
    const invalidInputs = [
      '',
      '#resume=',
      'v2.swiss-editorial.SGVsbG8',
      'v1.unknown-template.SGVsbG8',
      'v1.swiss-editorial.!!!invalid!!!',
      'v1.swiss-editorial.A', // invalid base64 length mod 4 === 1
      'v1.swiss-editorial._-__', // invalid UTF-8 sequence
      'v1.swiss-editorial.ICAgIA', // whitespace-only decoded markdown
      `v1.swiss-editorial.${'A'.repeat(13000)}`, // exceeds MAX_SHARE_PAYLOAD_LENGTH
    ];

    for (const payload of invalidInputs) {
      expect(decodeResumeShare(payload)).toBeNull();
    }
  });
});
