import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Engineering Contract Guardrails', () => {
  it('declares core invariants in prompt_contract.md', () => {
    const contract = readFileSync(resolve(process.cwd(), 'prompt_contract.md'), 'utf8');
    expect(contract).toContain('时间轴守恒');
    expect(contract).toContain('Aging');
    expect(contract).toContain('@custom-variant dark');
  });

  it('declares Tailwind CSS v4 class dark variant in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('@custom-variant dark (&:where(.dark, .dark *));');
  });
});
