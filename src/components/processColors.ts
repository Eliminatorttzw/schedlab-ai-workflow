import type { ProcessColorToken } from '../core/types';

export interface ProcessVisualStyle {
  readonly bg: string;
  readonly text: string;
  readonly border: string;
  readonly dot: string;
}

/**
 * Calibrated high-contrast industrial process chips (all foreground/background >= 4.5:1 WCAG AA).
 */
export const PROCESS_STYLES: Readonly<Record<ProcessColorToken, ProcessVisualStyle>> = {
  vermilion: {
    bg: '#FF6D1F',
    text: '#141414',
    border: '#D94E0F',
    dot: '#FF6D1F',
  },
  cyan: {
    bg: '#5BC0BE',
    text: '#071B2B',
    border: '#3A9E9C',
    dot: '#5BC0BE',
  },
  amber: {
    bg: '#F4AE52',
    text: '#1A1207',
    border: '#C98324',
    dot: '#F4AE52',
  },
  cobalt: {
    bg: '#3F72AF',
    text: '#F9FAFB',
    border: '#2B558A',
    dot: '#3F72AF',
  },
  emerald: {
    bg: '#34D399',
    text: '#06261B',
    border: '#10B981',
    dot: '#34D399',
  },
  rose: {
    bg: '#FB7185',
    text: '#1F080D',
    border: '#E11D48',
    dot: '#FB7185',
  },
  violet: {
    bg: '#A78BFA',
    text: '#140B29',
    border: '#7C3AED',
    dot: '#A78BFA',
  },
  slate: {
    bg: '#CBD5E1',
    text: '#0F172A',
    border: '#64748B',
    dot: '#94A3B8',
  },
};
