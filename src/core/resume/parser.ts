import type {
  InlineToken,
  ResumeDocument,
  ResumeEntry,
  ResumeSection,
} from './types';

const SAFE_PROTOCOL_RE = /^(https?:\/\/|mailto:)/i;

/**
 * Protocol allowlist to block javascript:, data:, vbscript:, and malformed URLs.
 */
export function sanitizeHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (!SAFE_PROTOCOL_RE.test(trimmed)) return null;
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 32 || code === 127) return null;
  }
  return trimmed;
}

/**
 * Parses **bold**, `code`, and [label](url) into safe React-renderable tokens.
 * Raw HTML tags are preserved as plain literal text and never interpreted.
 */
export function parseInlineTokens(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  // Supports single-level balanced parentheses inside URLs (e.g. Wikipedia links or javascript:alert(1))
  const pattern =
    /(\*\*([^*\n]+?)\*\*|`([^`\n]+?)`|\[([^\]\n]+?)\]\(((?:[^()\n]|\([^()\n]*\))+)\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', text: input.slice(lastIndex, match.index) });
    }

    if (match[2] !== undefined) {
      tokens.push({ kind: 'strong', text: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ kind: 'code', text: match[3] });
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const safeUrl = sanitizeHref(match[5]);
      if (safeUrl) {
        tokens.push({ kind: 'link', text: match[4], href: safeUrl });
      } else {
        // Downgrade unsafe link protocols to plain literal text without href
        tokens.push({ kind: 'text', text: match[4] });
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ kind: 'text', text: input.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ kind: 'text', text: '' }];
}

/**
 * Counts effective CJK characters + Latin/numeric words, stripping Markdown syntax tokens.
 */
export function countResumeWords(rawMarkdown: string): number {
  const stripped = rawMarkdown
    .replace(/\[([^\]\n]+)\]\([^)\n]+\)/g, '$1')
    .replace(/[#>*`_|~-]/g, ' ');
  const cjkCount = (stripped.match(/[\u4E00-\u9FFF]/g) ?? []).length;
  const latinWords = (stripped.match(/[A-Za-z0-9]+(?:[.+/#-][A-Za-z0-9]+)*/g) ?? []).length;
  return cjkCount + latinWords;
}

function parseEntryHeader(raw: string): { title: string; subtitle: string; period: string } {
  const parts = raw
    .split('|')
    .map((p) => p.trim())
    .filter((p, idx, arr) => p.length > 0 || idx < arr.length - 1);

  if (parts.length >= 3) {
    return {
      title: parts[0] ?? '',
      subtitle: parts[1] ?? '',
      period: parts.slice(2).join(' · '),
    };
  }
  if (parts.length === 2) {
    return {
      title: parts[0] ?? '',
      subtitle: '',
      period: parts[1] ?? '',
    };
  }
  return {
    title: parts[0] ?? raw.trim(),
    subtitle: '',
    period: '',
  };
}

export function parseResumeMarkdown(rawMarkdown: string): ResumeDocument {
  const normalized = (rawMarkdown ?? '').replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');

  let name = '未命名简历';
  let headline = '';
  const contacts: string[] = [];
  const sections: {
    heading: string;
    entries: {
      title: string;
      subtitle: string;
      period: string;
      bullets: InlineToken[][];
    }[];
    paragraphs: InlineToken[][];
  }[] = [];

  let currentSection: (typeof sections)[number] | null = null;
  let currentEntry: (typeof sections)[number]['entries'][number] | null = null;
  let seenFirstSection = false;
  let bulletCount = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^---+$/.test(line)) {
      continue;
    }

    if (line.startsWith('# ') && !seenFirstSection) {
      const parsedName = line.slice(2).trim();
      if (parsedName) name = parsedName;
      continue;
    }

    if (line.startsWith('> ') && !seenFirstSection) {
      const quoteText = line.slice(2).trim();
      headline = headline ? `${headline} · ${quoteText}` : quoteText;
      continue;
    }

    if (line.startsWith('## ')) {
      seenFirstSection = true;
      currentEntry = null;
      currentSection = {
        heading: line.slice(3).trim() || '未命名分节',
        entries: [],
        paragraphs: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (line.startsWith('### ')) {
      seenFirstSection = true;
      if (!currentSection) {
        currentSection = { heading: '核心经历', entries: [], paragraphs: [] };
        sections.push(currentSection);
      }
      const header = parseEntryHeader(line.slice(4).trim());
      currentEntry = {
        ...header,
        bullets: [],
      };
      currentSection.entries.push(currentEntry);
      continue;
    }

    if (!seenFirstSection) {
      const parts = line
        .split(/\s*[|·]\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      contacts.push(...parts);
      continue;
    }

    const bulletMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (bulletMatch && bulletMatch[1]) {
      bulletCount += 1;
      const tokens = parseInlineTokens(bulletMatch[1].trim());
      if (currentEntry) {
        currentEntry.bullets.push(tokens);
      } else if (currentSection) {
        currentSection.paragraphs.push(tokens);
      }
      continue;
    }

    if (currentSection) {
      currentSection.paragraphs.push(parseInlineTokens(line));
    }
  }

  const finalSections: ResumeSection[] = sections.map((sec) => ({
    heading: sec.heading,
    entries: sec.entries.map(
      (entry): ResumeEntry => ({
        title: entry.title,
        subtitle: entry.subtitle,
        period: entry.period,
        bullets: entry.bullets,
      }),
    ),
    paragraphs: sec.paragraphs,
  }));

  return {
    name,
    headline,
    contacts,
    sections: finalSections,
    wordCount: countResumeWords(normalized),
    bulletCount,
    rawMarkdown: normalized,
  };
}
