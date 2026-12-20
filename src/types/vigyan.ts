export type UnitId = 'chemistry' | 'biology' | 'optics' | 'electromagnetics' | 'environment';

export type PortalEngine = 'native' | 'playground' | 'unity';

export type LensTab = 'play' | 'theory' | 'scientists';

export interface IslandMeta {
  id: UnitId;
  roman: string;
  name: string;
  unitLabel: string;
  accent: string;
  position: [number, number, number];
  mapPos: { x: number; y: number };
  radius: number;
}

export interface EquationEntry {
  label: string;
  latex: string;
  note?: string;
}

export interface WhyDrawerItem {
  question: string;
  answerLatex?: string;
  answer: string;
}

export interface ScientistEntry {
  name: string;
  origin: 'Indian' | 'Global';
  era: string;
  contribution: string;
}

export interface ChapterMeta {
  id: number;
  slug: string;
  title: string;
  unitId: UnitId;
  engine: PortalEngine;
  phase1Ready: boolean;
  experienceTitle: string;
  experienceSummary: string;
  playgroundPath?: string;
  unityBuildPath?: string;
  promptSeed?: string;
  portalPosition: [number, number, number];
  mapPos: { x: number; y: number };
  equations: EquationEntry[];
  underTheHood: string[];
  whyDrawers: WhyDrawerItem[];
  scientists: ScientistEntry[];
}

export interface VigyanProgress {
  xp: number;
  completedChapters: number[];
  visitedChapters: number[];
  scores: Record<number, number>;
}

export interface PlaygroundXpMessage {
  type: 'VIGYAN_XP';
  chapterId: number;
  score: number;
}
