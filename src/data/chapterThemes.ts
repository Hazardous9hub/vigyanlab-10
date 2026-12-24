import type { CSSProperties } from 'react';
import type { ChapterTheme } from '../types/vigyan';

export const CHAPTER_THEMES: Record<number, ChapterTheme> = {
  1: {
    chapterId: 1,
    paper: '#F4F7FF',
    surface: '#FFFFFF',
    wash: '#E7EEFE',
    accent: '#1D4ED8',
    accentSoft: 'rgba(29, 78, 216, 0.12)',
    motifLabel: 'Stoichiometry Grid',
  },
  2: {
    chapterId: 2,
    paper: '#F7F4FF',
    surface: '#FFFFFF',
    wash: '#EDE7FE',
    accent: '#6D28D9',
    accentSoft: 'rgba(109, 40, 217, 0.12)',
    motifLabel: 'Litmus & pH Spectrum',
  },
  3: {
    chapterId: 3,
    paper: '#F3F9FC',
    surface: '#FFFFFF',
    wash: '#E3F1F8',
    accent: '#0369A1',
    accentSoft: 'rgba(3, 105, 161, 0.12)',
    motifLabel: 'Metallic Crystal Lattice',
  },
  4: {
    chapterId: 4,
    paper: '#F8F6F2',
    surface: '#FFFFFF',
    wash: '#EEEAE2',
    accent: '#4338CA',
    accentSoft: 'rgba(67, 56, 202, 0.12)',
    motifLabel: 'Hydrocarbon Hex Grid',
  },
  5: {
    chapterId: 5,
    paper: '#F3FAF6',
    surface: '#FFFFFF',
    wash: '#E2F4EA',
    accent: '#047857',
    accentSoft: 'rgba(4, 120, 87, 0.12)',
    motifLabel: 'Cellular & Vascular Flow',
  },
  6: {
    chapterId: 6,
    paper: '#F2F9F8',
    surface: '#FFFFFF',
    wash: '#E1F2F0',
    accent: '#0F766E',
    accentSoft: 'rgba(15, 118, 110, 0.12)',
    motifLabel: 'Synapse Signal Pulse',
  },
  7: {
    chapterId: 7,
    paper: '#FFF5F7',
    surface: '#FFFFFF',
    wash: '#FCE6EB',
    accent: '#BE123C',
    accentSoft: 'rgba(190, 18, 60, 0.12)',
    motifLabel: 'Botanical Petal Geometry',
  },
  8: {
    chapterId: 8,
    paper: '#F6FAEE',
    surface: '#FFFFFF',
    wash: '#E9F3D8',
    accent: '#3F6212',
    accentSoft: 'rgba(63, 98, 18, 0.12)',
    motifLabel: 'Mendelian Trait Matrix',
  },
  9: {
    chapterId: 9,
    paper: '#FFF7F4',
    surface: '#FFFFFF',
    wash: '#FDE9E2',
    accent: '#D9381E',
    accentSoft: 'rgba(217, 56, 30, 0.12)',
    motifLabel: 'Optical Ray Axis',
  },
  10: {
    chapterId: 10,
    paper: '#F6F5FF',
    surface: '#FFFFFF',
    wash: '#EAE8FE',
    accent: '#4F46E5',
    accentSoft: 'rgba(79, 70, 229, 0.12)',
    motifLabel: 'Prism Refraction',
  },
  11: {
    chapterId: 11,
    paper: '#FFFBEB',
    surface: '#FFFFFF',
    wash: '#FEF3C7',
    accent: '#B45309',
    accentSoft: 'rgba(180, 83, 9, 0.12)',
    motifLabel: 'Copper Circuit Bus',
  },
  12: {
    chapterId: 12,
    paper: '#F4F7FA',
    surface: '#FFFFFF',
    wash: '#E5ECF4',
    accent: '#1E40AF',
    accentSoft: 'rgba(30, 64, 175, 0.12)',
    motifLabel: 'Solenoid Flux Loops',
  },
  13: {
    chapterId: 13,
    paper: '#F5FAF2',
    surface: '#FFFFFF',
    wash: '#E6F2DF',
    accent: '#15803D',
    accentSoft: 'rgba(21, 128, 61, 0.12)',
    motifLabel: 'Trophic Pyramid Terraces',
  },
};

export function getChapterTheme(chapterId: number): ChapterTheme {
  return CHAPTER_THEMES[chapterId] ?? CHAPTER_THEMES[1];
}

export function getChapterCssVars(chapterId: number): CSSProperties {
  const theme = getChapterTheme(chapterId);
  return {
    '--ch-paper': theme.paper,
    '--ch-surface': theme.surface,
    '--ch-wash': theme.wash,
    '--ch-accent': theme.accent,
    '--ch-accent-soft': theme.accentSoft,
  } as CSSProperties;
}
