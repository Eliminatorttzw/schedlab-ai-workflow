import {
  isValidTemplateId,
  MAX_SHARE_PAYLOAD_LENGTH,
  type ResumeTemplateId,
} from './types';

const SHARE_VERSION = 'v1';
const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export interface DecodedResumeShare {
  readonly template: ResumeTemplateId;
  readonly markdown: string;
}

/**
 * Pure TypeScript UTF-8 -> Base64URL encoder (zero window/Buffer dependency).
 */
function bytesToBase64Url(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!;
    const b1 = i + 1 < bytes.length ? bytes[i + 1]! : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2]! : 0;

    out += B64_ALPHABET[(b0 >> 2) & 0x3f];
    out += B64_ALPHABET[((b0 & 0x03) << 4) | ((b1 >> 4) & 0x0f)];
    if (i + 1 < bytes.length) {
      out += B64_ALPHABET[((b1 & 0x0f) << 2) | ((b2 >> 6) & 0x03)];
    }
    if (i + 2 < bytes.length) {
      out += B64_ALPHABET[b2 & 0x3f];
    }
  }
  return out;
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!input || !/^[A-Za-z0-9\-_]+$/.test(input)) return null;
  if (input.length % 4 === 1) return null;

  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64_ALPHABET.length; i++) {
    lookup[B64_ALPHABET.charCodeAt(i)] = i;
  }

  const outLen = Math.floor((input.length * 3) / 4);
  const out = new Uint8Array(outLen);
  let pos = 0;

  for (let i = 0; i < input.length; i += 4) {
    const c0 = lookup[input.charCodeAt(i)] ?? -1;
    const c1 = lookup[input.charCodeAt(i + 1)] ?? -1;
    const c2 = i + 2 < input.length ? (lookup[input.charCodeAt(i + 2)] ?? -1) : 0;
    const c3 = i + 3 < input.length ? (lookup[input.charCodeAt(i + 3)] ?? -1) : 0;
    if (c0 < 0 || c1 < 0 || c2 < 0 || c3 < 0) return null;

    out[pos++] = (c0 << 2) | (c1 >> 4);
    if (i + 2 < input.length && pos < outLen) {
      out[pos++] = ((c1 & 0x0f) << 4) | (c2 >> 2);
    }
    if (i + 3 < input.length && pos < outLen) {
      out[pos++] = ((c2 & 0x03) << 6) | c3;
    }
  }

  return out;
}

export function encodeResumeShare(markdown: string, template: ResumeTemplateId): string {
  const safeTemplate: ResumeTemplateId = isValidTemplateId(template)
    ? template
    : 'swiss-editorial';
  const bytes = new TextEncoder().encode(markdown);
  return `${SHARE_VERSION}.${safeTemplate}.${bytesToBase64Url(bytes)}`;
}

export function decodeResumeShare(rawInput: string): DecodedResumeShare | null {
  try {
    if (typeof rawInput !== 'string') return null;
    const trimmed = rawInput.trim().replace(/^#?resume=/i, '');
    if (!trimmed || trimmed.length > MAX_SHARE_PAYLOAD_LENGTH) return null;

    const parts = trimmed.split('.');
    if (parts.length !== 3) return null;

    const [version, templateRaw, payloadRaw] = parts;
    if (version !== SHARE_VERSION || !isValidTemplateId(templateRaw) || !payloadRaw) {
      return null;
    }

    const bytes = base64UrlToBytes(payloadRaw);
    if (!bytes || bytes.length === 0) return null;

    const markdown = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (!markdown.trim()) return null;

    return {
      template: templateRaw,
      markdown,
    };
  } catch {
    return null;
  }
}
