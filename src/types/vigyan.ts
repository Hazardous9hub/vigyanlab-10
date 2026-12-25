export type UnitId = 'chemistry' | 'biology' | 'optics' | 'electromagnetics' | 'environment';

export type BoardSection = 'Chemistry' | 'Biology' | 'Physics';

export type PortalEngine = 'native' | 'playground';

export type StudioTab = 'slides' | 'experiment' | 'game' | 'video' | 'scientists';

export type StudioMode = 'learn' | 'mcq' | 'pyqs' | 'lab' | 'games';

export type MarkWeight = 1 | 2 | 3 | 4 | 5;

export type DoodleKey =
  | 'atom'
  | 'flask'
  | 'leaf'
  | 'dna'
  | 'prism'
  | 'bulb'
  | 'magnet'
  | 'globe'
  | 'spark'
  | 'note';

export interface NoteBlock {
  id: string;
  order: number;
  heading: string;
  paragraphs: string[];
  bullets: string[];
  doodleKey?: DoodleKey;
}

export interface PdfExperimentItem {
  id: string;
  chapterId: number;
  refLabel: string;
  source: 'pdf' | 'ncert-companion';
  title: string;
  aim: string;
  materials: string[];
  steps: string[];
  equationRaw?: string | null;
  equationLatex?: string;
  colourBefore?: { label: string; hex: string };
  colourAfter?: { label: string; hex: string };
  gasEvolved?: string | null;
  precipitate?: string | null;
  energyChange?: 'exothermic' | 'endothermic' | 'none';
  observation: string;
  conclusion: string;
  sceneKey?: ActivitySceneKey;
}

export interface ExtractedChapterPayload {
  chapterId: number;
  sourceFiles: string[];
  notes: NoteBlock[];
  pdfExperiments: PdfExperimentItem[];
}

export interface CompetitiveMcqItem {
  id: string;
  chapterId: number;
  paperCode: string;
  questionType: 'standard' | 'assertion-reason' | 'case-mcq';
  question: string;
  options: string[];
  correctIndex?: number;
  explanation?: string;
}

export interface SamplePaperPyqItem {
  id: string;
  chapterId: number;
  paperCode: string;
  year: string;
  marks: MarkWeight;
  section?: string;
  question: string;
  hint?: string;
}

export type ModuleType = 'notes' | 'activity' | 'lab' | 'pyq' | 'game' | 'quiz' | 'feedback';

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

export interface ReactionEntry {
  id: string;
  title: string;
  equationLatex: string;
  reactionType: string;
  colourBefore: string;
  colourAfter: string;
  beforeHex?: string;
  afterHex?: string;
  gasEvolved?: string;
  precipitate?: string;
  conditions?: string;
  boardImportance: string;
}

export type ActivitySceneKey =
  | 'displacement'
  | 'decomposition'
  | 'precipitate'
  | 'acidGas'
  | 'thermite'
  | 'esterification'
  | 'stomata'
  | 'phototropism'
  | 'reproduction'
  | 'optics'
  | 'prismDispersion'
  | 'ohmCircuit'
  | 'kickingRod'
  | 'genetics'
  | 'ecosystem';

export interface ActivityWalkthrough {
  id: string;
  ncertRef: string;
  title: string;
  sceneKey: ActivitySceneKey;
  beforeLabel: string;
  beforeHex: string;
  afterLabel: string;
  afterHex: string;
  gasEvolved?: string;
  precipitate?: string;
  equationLatex?: string;
  steps: string[];
  whyHappens: string;
  boardResult: string;
}

export interface BoardPyqItem {
  id: string;
  year: string;
  marks: MarkWeight;
  question: string;
  options?: string[];
  correctIndex?: number;
  answer: string;
  answerLatex?: string;
  hint: string;
}

export interface CrosswordClue {
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  answer: string;
  clue: string;
}

export interface CrosswordPuzzleData {
  rows: number;
  cols: number;
  clues: CrosswordClue[];
}

export interface SequencePuzzleData {
  id: string;
  title: string;
  steps: string[];
  hint: string;
}

export interface BoardTrapItem {
  id: string;
  trap: string;
  reality: string;
  cbseTip: string;
}

export interface SciWordleItem {
  word: string;
  hint: string;
  boardFact: string;
}

export interface CategorySortData {
  title: string;
  buckets: Array<{ id: string; label: string }>;
  items: Array<{ id: string; label: string; bucketId: string; note: string }>;
}

export interface ChapterGamesData {
  matchPairs: Array<{ id: string; prompt: string; match: string }>;
  fillBlocks: Array<{ id: string; prompt: string; answer: string; options: string[]; hint: string }>;
  treasureClues: Array<{ id: string; clue: string; answer: string; options: string[] }>;
  crossword?: CrosswordPuzzleData;
  sequencePuzzle?: SequencePuzzleData;
  wordleWords?: SciWordleItem[];
  categorySort?: CategorySortData;
  sprintQuestions?: Array<{ id: string; prompt: string; options: string[]; correctIndex: number }>;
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
  reactions?: ReactionEntry[];
  activities?: ActivityWalkthrough[];
  pyqs?: BoardPyqItem[];
  boardTraps?: BoardTrapItem[];
  games?: ChapterGamesData;
}

export interface ChapterSummary {
  id: number;
  slug: string;
  title: string;
  unitId: UnitId;
  engine: PortalEngine;
  hasNativeLab: boolean;
  experienceTitle: string;
  experienceSummary: string;
  gameMode: GameConfig['mode'];
  slideCount: number;
  mapPos: { x: number; y: number };
}

export interface ChapterTheme {
  chapterId: number;
  paper: string;
  surface: string;
  wash: string;
  accent: string;
  accentSoft: string;
  motifLabel: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  sessionToken?: string;
  isGuest: boolean;
}

export interface ActivityAttemptInput {
  chapterId: number;
  moduleType: ModuleType;
  activityKey: string;
  score: number;
  maxScore: number;
  attemptsCount: number;
  isCorrect: boolean;
}

export interface VigyanProgress {
  xp: number;
  completedChapters: number[];
  visitedChapters: number[];
  slidesReadIds: string[];
  checkpointsPassedIds: string[];
  pyqsSolvedIds?: string[];
  chapterBestScores: Record<number, number>;
}

export interface PlaygroundXpMessage {
  type: 'VIGYAN_XP';
  chapterId: number;
  score: number;
}
