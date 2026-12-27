export type ResumeTemplateId = 'swiss-editorial' | 'classic-academic' | 'tech-compact';

export const RESUME_TEMPLATE_IDS: readonly ResumeTemplateId[] = [
  'swiss-editorial',
  'classic-academic',
  'tech-compact',
];

export const MAX_SHARE_PAYLOAD_LENGTH = 12000;

export interface InlineToken {
  readonly kind: 'text' | 'strong' | 'code' | 'link';
  readonly text: string;
  readonly href?: string;
}

export interface ResumeEntry {
  readonly title: string;
  readonly subtitle: string;
  readonly period: string;
  readonly bullets: readonly (readonly InlineToken[])[];
}

export interface ResumeSection {
  readonly heading: string;
  readonly entries: readonly ResumeEntry[];
  readonly paragraphs: readonly (readonly InlineToken[])[];
}

export interface ResumeDocument {
  readonly name: string;
  readonly headline: string;
  readonly contacts: readonly string[];
  readonly sections: readonly ResumeSection[];
  readonly wordCount: number;
  readonly bulletCount: number;
  readonly rawMarkdown: string;
}

export interface AtsCheckItem {
  readonly id: string;
  readonly label: string;
  readonly passed: boolean;
  readonly score: number;
  readonly maxScore: number;
  readonly detail: string;
}

export interface AtsAuditReport {
  readonly totalScore: number;
  readonly grade: 'S' | 'A' | 'B' | 'C';
  readonly checks: readonly AtsCheckItem[];
  readonly detectedKeywords: readonly string[];
  readonly quantifiedBulletRatio: number;
  readonly suggestions: readonly string[];
}

export interface ResumePreset {
  readonly id: string;
  readonly label: string;
  readonly badge: string;
  readonly template: ResumeTemplateId;
  readonly markdown: string;
}

export interface ResumeTemplateMeta {
  readonly id: ResumeTemplateId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
}

export const RESUME_TEMPLATE_META: Readonly<Record<ResumeTemplateId, ResumeTemplateMeta>> = {
  'swiss-editorial': {
    id: 'swiss-editorial',
    label: '瑞士编辑风',
    shortLabel: 'SWISS',
    description: '高对比左对齐大姓名与清晰分节眉标，适合前端、全栈与产品工程岗位。',
  },
  'classic-academic': {
    id: 'classic-academic',
    label: '经典学术风',
    shortLabel: 'ACADEMIC',
    description: '居中衬线表头与严谨双线层级，适合保研夏令营、科研与传统大厂投递。',
  },
  'tech-compact': {
    id: 'tech-compact',
    label: '极客一页版',
    shortLabel: 'COMPACT',
    description: '高密度紧凑行距与技术胶囊标签，适合多项目经历的后端与 AI 工程简历。',
  },
};

export function isValidTemplateId(value: unknown): value is ResumeTemplateId {
  return (
    typeof value === 'string' &&
    (RESUME_TEMPLATE_IDS as readonly string[]).includes(value)
  );
}
