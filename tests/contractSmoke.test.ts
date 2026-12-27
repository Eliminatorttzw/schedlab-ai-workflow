import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Engineering Contract Guardrails', () => {
  it('declares FolioMark core invariants in prompt_contract.md', () => {
    const contract = readFileSync(resolve(process.cwd(), 'prompt_contract.md'), 'utf8');
    expect(contract).toContain('FolioMark');
    expect(contract).toContain('XSS');
    expect(contract).toContain('ATS');
    expect(contract).toContain('@custom-variant dark');
    expect(contract).toContain('--surface-inverse');
  });

  it('declares Tailwind CSS v4 class dark variant in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('@custom-variant dark (&:where(.dark, .dark *));');
  });
});
