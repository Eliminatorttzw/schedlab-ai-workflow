import { describe, expect, it } from 'vitest';
import {
  countResumeWords,
  parseInlineTokens,
  parseResumeMarkdown,
  sanitizeHref,
} from '../src/core/resume/parser';

describe('Markdown Resume Semantic Parser & XSS Guardrails', () => {
  it('parses header, headline, contacts, sections, entries, and inline tokens accurately', () => {
    const md = `# 张思远
> 后端与云原生实习生
zhang@example.com | 138-0000-0000 | github.com/zhangsy

## 项目经历
### 分布式缓存网关 | 核心研发 | 2026.05 - 2026.10
- 使用 \`Go\` 与 **Redis** 将 P99 延迟降低 **48%**，详见 [仓库地址](https://github.com/zhangsy/cache)。
`;

    const doc = parseResumeMarkdown(md);
    expect(doc.name).toBe('张思远');
    expect(doc.headline).toBe('后端与云原生实习生');
    expect(doc.contacts).toEqual(['zhang@example.com', '138-0000-0000', 'github.com/zhangsy']);
    expect(doc.sections).toHaveLength(1);
    expect(doc.sections[0]?.heading).toBe('项目经历');
    expect(doc.sections[0]?.entries[0]).toMatchObject({
      title: '分布式缓存网关',
      subtitle: '核心研发',
      period: '2026.05 - 2026.10',
    });
    expect(doc.bulletCount).toBe(1);

    const tokens = doc.sections[0]?.entries[0]?.bullets[0] ?? [];
    expect(tokens.some((t) => t.kind === 'code' && t.text === 'Go')).toBe(true);
    expect(tokens.some((t) => t.kind === 'strong' && t.text === 'Redis')).toBe(true);
    expect(
      tokens.some(
        (t) =>
          t.kind === 'link' &&
          t.text === '仓库地址' &&
          t.href === 'https://github.com/zhangsy/cache',
      ),
    ).toBe(true);
  });

  it('blocks dangerous protocols and preserves raw HTML tags as plain literal text (XSS protection)', () => {
    expect(sanitizeHref('https://example.com')).toBe('https://example.com');
    expect(sanitizeHref('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(sanitizeHref('javascript:alert(1)')).toBeNull();
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHref('vbscript:msgbox(1)')).toBeNull();

    const unsafeLine =
      '点击 [恶意链接](javascript:alert(1)) 以及 <script>alert("xss")</script>';
    const tokens = parseInlineTokens(unsafeLine);
    expect(tokens.every((t) => t.kind !== 'link')).toBe(true);
    const rendered = tokens.map((t) => t.text).join('');
    expect(rendered).toContain('恶意链接');
    expect(rendered).not.toContain('恶意链接)');
    expect(rendered).toContain('<script>');

    // Balanced parentheses in safe URLs (e.g. Wikipedia) must still parse cleanly
    const wikiTokens = parseInlineTokens(
      '参考 [C语言](https://en.wikipedia.org/wiki/C_(programming_language))',
    );
    expect(
      wikiTokens.some(
        (t) =>
          t.kind === 'link' &&
          t.href === 'https://en.wikipedia.org/wiki/C_(programming_language)',
      ),
    ).toBe(true);
  });

  it('handles empty, whitespace-only, and headerless inputs gracefully without throwing', () => {
    const emptyDoc = parseResumeMarkdown('   \n\n  ');
    expect(emptyDoc.name).toBe('未命名简历');
    expect(emptyDoc.sections).toEqual([]);
    expect(emptyDoc.wordCount).toBe(0);
    expect(emptyDoc.bulletCount).toBe(0);

    const twoPartEntry = parseResumeMarkdown('### 单项经历 | 2026.01\n- 完成 **任务**');
    expect(twoPartEntry.sections[0]?.heading).toBe('核心经历');
    expect(twoPartEntry.sections[0]?.entries[0]?.period).toBe('2026.01');
  });

  it('counts CJK characters and English tokens accurately while stripping markdown syntax', () => {
    expect(countResumeWords('# 张三\n- 使用 `TypeScript` 提升 **40%** 效率')).toBeGreaterThanOrEqual(
      9,
    );
  });
});
