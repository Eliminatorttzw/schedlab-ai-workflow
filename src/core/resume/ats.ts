import type { AtsAuditReport, AtsCheckItem, InlineToken, ResumeDocument } from './types';

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_OR_LINK_RE = /(1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}|github\.com\/[A-Za-z0-9_-]+|https?:\/\/)/i;

const QUANTIFIED_RE =
  /(\d+(\.\d+)?\s*(%|倍|ms|s|秒|分钟|小时|天|万|千|k|K|M|GB|MB|QPS|TPS|FPS|项|个|篇|名|人|\+)|TOP\s*\d+|前\s*\d+%|GPA\s*\d\.\d)/i;

const ACTION_VERBS = [
  '设计',
  '主导',
  '构建',
  '实现',
  '优化',
  '重构',
  '提升',
  '降低',
  '负责',
  '推进',
  '搭建',
  '落地',
  '解决',
  '研发',
  '集成',
  '发布',
  'architected',
  'built',
  'designed',
  'implemented',
  'optimized',
  'reduced',
  'improved',
  'led',
  'developed',
  'deployed',
] as const;

const TECH_KEYWORD_CATALOG: readonly { label: string; pattern: RegExp }[] = [
  { label: 'TypeScript', pattern: /\btypescript\b/i },
  { label: 'JavaScript', pattern: /\bjavascript\b/i },
  { label: 'React', pattern: /\breact\b/i },
  { label: 'Vue', pattern: /\bvue(\.?js)?\b/i },
  { label: 'Next.js', pattern: /\bnext\.?js\b/i },
  { label: 'Tailwind CSS', pattern: /\btailwind/i },
  { label: 'Node.js', pattern: /\bnode\.?js\b/i },
  { label: 'Python', pattern: /\bpython\b/i },
  { label: 'Java', pattern: /\bjava\b(?!script)/i },
  { label: 'Go', pattern: /\b(golang|go)\b/i },
  { label: 'C++', pattern: /(c\+\+|cpp)/i },
  { label: 'SQL', pattern: /\b(mysql|postgresql|postgres|sqlite|sql)\b/i },
  { label: 'Redis', pattern: /\bredis\b/i },
  { label: 'Docker', pattern: /\bdocker\b/i },
  { label: 'Linux', pattern: /\blinux\b/i },
  { label: 'Git', pattern: /\bgit\b(?!hub)/i },
  { label: 'GitHub Actions', pattern: /github\s*actions|ci\/cd/i },
  { label: 'Vitest/Jest', pattern: /\b(vitest|jest|pytest|junit)\b/i },
  { label: 'PyTorch', pattern: /\bpytorch\b/i },
  { label: 'LLM/Agent', pattern: /\b(llm|rag|agent|prompt)\b/i },
];

function tokensToPlainText(tokens: readonly InlineToken[]): string {
  return tokens.map((t) => t.text).join('');
}

function roundTo(val: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(val * factor) / factor;
}

export function auditResume(doc: ResumeDocument): AtsAuditReport {
  const contactJoined = doc.contacts.join(' ');
  const hasEmail = EMAIL_RE.test(contactJoined);
  const hasSecondaryContact = PHONE_OR_LINK_RE.test(contactJoined);

  // 1. Contact completeness (15 pts)
  let contactScore = 0;
  if (hasEmail) contactScore += 9;
  if (hasSecondaryContact) contactScore += 6;
  const contactCheck: AtsCheckItem = {
    id: 'contact',
    label: '联系方式完整性',
    passed: contactScore === 15,
    score: contactScore,
    maxScore: 15,
    detail:
      contactScore === 15
        ? '已包含标准邮箱与手机/GitHub 联系方式'
        : !hasEmail
          ? '缺少有效电子邮箱（HR 与 ATS 必检字段）'
          : '建议补充手机号或 GitHub 个人主页链接',
  };

  // 2. Core sections structure (20 pts)
  const headingText = doc.sections.map((s) => s.heading.toLowerCase()).join(' ');
  const hasEducation = /(教育|学历|education)/.test(headingText);
  const hasExperience = /(项目|实习|经历|科研|experience|project)/.test(headingText);
  const hasSkills = /(技能|技术栈|专业技能|skill)/.test(headingText);
  const sectionHits = [hasEducation, hasExperience, hasSkills].filter(Boolean).length;
  const sectionScore = sectionHits === 3 ? 20 : sectionHits === 2 ? 13 : sectionHits === 1 ? 6 : 0;
  const sectionCheck: AtsCheckItem = {
    id: 'sections',
    label: '核心分节结构',
    passed: sectionHits === 3,
    score: sectionScore,
    maxScore: 20,
    detail:
      sectionHits === 3
        ? '完整涵盖教育背景、项目/实习经历与专业技能'
        : `已覆盖 ${sectionHits}/3 项核心板块（建议补全教育、经历、技能）`,
  };

  // Collect all bullet lines
  const allBullets: string[] = [];
  for (const sec of doc.sections) {
    for (const entry of sec.entries) {
      for (const b of entry.bullets) {
        allBullets.push(tokensToPlainText(b));
      }
    }
  }

  // 3. Quantified achievements (25 pts)
  const quantifiedCount = allBullets.filter((b) => QUANTIFIED_RE.test(b)).length;
  const quantifiedBulletRatio = allBullets.length > 0 ? roundTo(quantifiedCount / allBullets.length, 2) : 0;
  let quantifiedScore = 0;
  if (allBullets.length > 0) {
    if (quantifiedBulletRatio >= 0.5 && quantifiedCount >= 3) {
      quantifiedScore = 25;
    } else if (quantifiedCount >= 2) {
      quantifiedScore = 16;
    } else if (quantifiedCount >= 1) {
      quantifiedScore = 8;
    }
  }
  const quantifiedCheck: AtsCheckItem = {
    id: 'quantified',
    label: '量化成果指标',
    passed: quantifiedScore === 25,
    score: quantifiedScore,
    maxScore: 25,
    detail:
      allBullets.length === 0
        ? '尚未添加项目要点（使用 - 开头描述经历）'
        : `共 ${quantifiedCount}/${allBullets.length} 条要点含数字量化成果（占比 ${Math.round(quantifiedBulletRatio * 100)}%）`,
  };

  // 4. Action verbs strength (15 pts)
  const verbBulletCount = allBullets.filter((b) => {
    const lower = b.toLowerCase();
    return ACTION_VERBS.some((verb) => lower.includes(verb));
  }).length;
  const verbRatio = allBullets.length > 0 ? verbBulletCount / allBullets.length : 0;
  const verbScore =
    allBullets.length === 0
      ? 0
      : verbRatio >= 0.6 && verbBulletCount >= 3
        ? 15
        : verbBulletCount >= 2
          ? 10
          : verbBulletCount >= 1
            ? 5
            : 0;
  const verbCheck: AtsCheckItem = {
    id: 'verbs',
    label: '强行动动词表达',
    passed: verbScore === 15,
    score: verbScore,
    maxScore: 15,
    detail:
      verbScore === 15
        ? `${verbBulletCount}/${allBullets.length} 条经历使用明确技术动词（设计/优化/构建等）`
        : '建议用“主导/重构/优化/降低”等强动作词开头替代平铺直叙',
  };

  // 5. One-page length health (15 pts)
  let lengthScore = 0;
  let lengthDetail = '';
  if (doc.wordCount >= 320 && doc.wordCount <= 950) {
    lengthScore = 15;
    lengthDetail = `有效字词数 ${doc.wordCount}，处于 A4 单页黄金密度区间（320–950）`;
  } else if (doc.wordCount > 950) {
    lengthScore = 9;
    lengthDetail = `有效字词数 ${doc.wordCount} 偏多，导出 A4 可能溢出至第二页，建议精简`;
  } else if (doc.wordCount >= 160) {
    lengthScore = 8;
    lengthDetail = `有效字词数 ${doc.wordCount} 略偏少，可补充核心项目技术难点与产出`;
  } else {
    lengthScore = doc.wordCount > 0 ? 3 : 0;
    lengthDetail = `有效字词数仅 ${doc.wordCount}，内容过于单薄`;
  }
  const lengthCheck: AtsCheckItem = {
    id: 'length',
    label: 'A4 单页篇幅健康度',
    passed: lengthScore === 15,
    score: lengthScore,
    maxScore: 15,
    detail: lengthDetail,
  };

  // 6. Technical keyword extraction (10 pts) — scan ONLY sanitized AST plain text (never rawMarkdown)
  const sanitizedCorpusParts: string[] = [doc.name, doc.headline, ...doc.contacts];
  for (const sec of doc.sections) {
    sanitizedCorpusParts.push(sec.heading);
    for (const entry of sec.entries) {
      sanitizedCorpusParts.push(entry.title, entry.subtitle, entry.period);
      for (const b of entry.bullets) {
        sanitizedCorpusParts.push(tokensToPlainText(b));
      }
    }
    for (const p of sec.paragraphs) {
      sanitizedCorpusParts.push(tokensToPlainText(p));
    }
  }
  const sanitizedCorpus = sanitizedCorpusParts.join(' ');

  const detectedKeywords: string[] = [];
  for (const kw of TECH_KEYWORD_CATALOG) {
    if (kw.pattern.test(sanitizedCorpus)) {
      detectedKeywords.push(kw.label);
    }
  }
  const keywordScore =
    detectedKeywords.length >= 5 ? 10 : Math.min(10, detectedKeywords.length * 2);
  const keywordCheck: AtsCheckItem = {
    id: 'keywords',
    label: '技术栈关键词覆盖',
    passed: keywordScore === 10,
    score: keywordScore,
    maxScore: 10,
    detail:
      detectedKeywords.length > 0
        ? `已识别 ${detectedKeywords.length} 项主流工程关键词`
        : '未识别到明显技术栈关键词，建议用行内代码标记核心框架与工具',
  };

  const checks: readonly AtsCheckItem[] = [
    contactCheck,
    sectionCheck,
    quantifiedCheck,
    verbCheck,
    lengthCheck,
    keywordCheck,
  ];

  const totalScore = checks.reduce((sum, item) => sum + item.score, 0);
  const grade: AtsAuditReport['grade'] =
    totalScore >= 90 ? 'S' : totalScore >= 80 ? 'A' : totalScore >= 65 ? 'B' : 'C';

  const suggestions = checks.filter((c) => !c.passed).map((c) => `${c.label}：${c.detail}`);
  if (suggestions.length === 0) {
    suggestions.push('全部 6 项 ATS 规范体检均已达标，可直接一键导出 A4 PDF 投递！');
  }

  return {
    totalScore,
    grade,
    checks,
    detectedKeywords,
    quantifiedBulletRatio,
    suggestions,
  };
}
