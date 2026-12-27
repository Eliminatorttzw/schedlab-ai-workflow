import { describe, expect, it } from 'vitest';
import { auditResume } from '../src/core/resume/ats';
import { parseResumeMarkdown } from '../src/core/resume/parser';
import { RESUME_PRESETS } from '../src/core/resume/presets';

describe('ATS Resume Compliance & Quantification Audit Engine', () => {
  it('enforces bounded scoring invariants (0..100, exact sum) across all presets', () => {
    for (const preset of RESUME_PRESETS) {
      const doc = parseResumeMarkdown(preset.markdown);
      const report = auditResume(doc);
      const maxSum = report.checks.reduce((s, c) => s + c.maxScore, 0);
      const scoreSum = report.checks.reduce((s, c) => s + c.score, 0);

      expect(maxSum).toBe(100);
      expect(report.totalScore).toBe(scoreSum);
      expect(report.totalScore).toBeGreaterThanOrEqual(85);
      expect(['S', 'A']).toContain(report.grade);
      expect(report.detectedKeywords.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('scores a weak resume without contacts or numbers significantly lower with actionable advice', () => {
    const weakMd = `# 某同学
> 找实习

## 经历
### 课程作业
- 写了一些页面代码。
- 参加过小组讨论。
`;
    const weakReport = auditResume(parseResumeMarkdown(weakMd));
    const strongReport = auditResume(parseResumeMarkdown(RESUME_PRESETS[0]!.markdown));

    expect(weakReport.totalScore).toBeLessThan(40);
    expect(weakReport.grade).toBe('C');
    expect(strongReport.totalScore - weakReport.totalScore).toBeGreaterThan(50);
    expect(weakReport.suggestions.some((s) => s.includes('联系方式'))).toBe(true);
    expect(weakReport.suggestions.some((s) => s.includes('量化成果'))).toBe(true);
  });

  it('flags oversized resumes exceeding 950 words as one-page overflow risk', () => {
    const longBody = '优化系统性能降低延迟 '.repeat(120);
    const oversized = `# 测试用户
test@example.com | 138-0000-0000
## 教育背景
## 项目经历
### 长项目 | 2026
- ${longBody}
## 专业技能
- TypeScript React Node.js Docker Git`;

    const report = auditResume(parseResumeMarkdown(oversized));
    const lenCheck = report.checks.find((c) => c.id === 'length')!;
    expect(lenCheck.passed).toBe(false);
    expect(lenCheck.detail).toContain('溢出');
  });

  it('never counts blocked javascript: XSS protocols as legitimate JavaScript tech keywords (v2.1.0 regression)', () => {
    const xssResume = `# 安全测试
test@example.com | 138-0000-0000
## 项目经历
### 后端服务 | 2026
- 使用 \`Go\` 实现接口，忽略 [恶意链接](javascript:alert(1))。`;

    const report = auditResume(parseResumeMarkdown(xssResume));
    expect(report.detectedKeywords).toContain('Go');
    expect(report.detectedKeywords).not.toContain('JavaScript');
  });
});
