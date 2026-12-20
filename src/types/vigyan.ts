export type UnitId = 'chemistry' | 'biology' | 'optics' | 'electromagnetics' | 'environment';

export type BoardSection = 'Chemistry' | 'Biology' | 'Physics';

export type PortalEngine = 'native' | 'playground';

export type StudioTab = 'slides' | 'experiment' | 'game' | 'video' | 'scientists';

export interface IslandMeta {
  id: UnitId;
  roman: string;
  name: string;
  unitLabel: string;
  boardSection: BoardSection;
  marksWeight: number;
  accent: string;
  mapPos: { x: number; y: number };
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

export interface SlideCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationLatex?: string;
  xpReward: number;
}

export interface ConceptSlide {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  formulaLatex?: string;
  whyDrawer?: WhyDrawerItem;
  check?: SlideCheck;
}

export interface VideoChapterMark {
  timeSec: number;
  label: string;
}

export interface VideoCheckpoint {
  id: string;
  atTimeSec: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationLatex?: string;
  xpReward: number;
}

export interface VideoLesson {
  title: string;
  embedUrl?: string;
  durationLabel: string;
  chapters: VideoChapterMark[];
  checkpoints: VideoCheckpoint[];
}

export type GameConfig =
  | {
      mode: 'iframe';
      path: string;
      title: string;
      instructions: string;
    }
  | {
      mode: 'native';
      componentKey: string;
      title: string;
      instructions: string;
    };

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
  hasNativeLab: boolean;
  experienceTitle: string;
  experienceSummary: string;
  gameConfig: GameConfig;
  videoLesson: VideoLesson;
  slides: ConceptSlide[];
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
  slidesReadIds: string[];
  checkpointsPassedIds: string[];
  chapterBestScores: Record<number, number>;
}

export interface PlaygroundXpMessage {
  type: 'VIGYAN_XP';
  chapterId: number;
  score: number;
}
