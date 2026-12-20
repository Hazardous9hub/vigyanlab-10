import { Suspense, lazy, useState } from 'react';
import { Loupe } from '@lucasmarkes/hairline/react';
import { Award, Box, Compass, Map as MapIcon, RotateCcw, Sparkles } from 'lucide-react';
import { Archipelago2D } from './components/Archipelago2D';
import { PortalHost } from './components/PortalHost';
import { CHAPTERS } from './data/curriculum';
import { useProgress } from './hooks/useProgress';
import type { ChapterMeta } from './types/vigyan';

const Archipelago3D = lazy(() =>
  import('./components/Archipelago3D').then((m) => ({ default: m.Archipelago3D })),
);

export function App() {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeChapter, setActiveChapter] = useState<ChapterMeta | null>(null);
  const { progress, markVisited, awardXp, resetProgress } = useProgress();

  const handleEnterPortal = (chapter: ChapterMeta) => {
    markVisited(chapter.id);
    setActiveChapter(chapter);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      {/* Archival Lab Notebook Top Bar */}
      <header className="border-b border-[#E5E3DC] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="hidden h-11 w-11 shrink-0 overflow-hidden border border-[#E5E3DC] bg-[#FAF9F6] sm:block">
              <Loupe className="h-full w-full" intensity={0.6} label="VigyanLab Inspection Loupe" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#575651]">
                <span>NCERT Class 10 Science</span>
                <span>•</span>
                <span>5 Units / 13 Portals</span>
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-[#141413] sm:text-xl">
                VigyanLab 10 — Science Archipelago
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* XP & Progress Telemetry */}
            <div className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs">
              <Award className="h-3.5 w-3.5 text-[#047857]" />
              <span className="font-mono font-semibold tabular-nums">{progress.xp} XP</span>
              <span className="text-[#E5E3DC]">|</span>
              <span className="font-mono text-[#575651] tabular-nums">
                {progress.completedChapters.length}/13 Portals
              </span>
            </div>

            {/* 3D / 2D Fallback Mode Toggle */}
            {!activeChapter && (
              <div className="flex border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium transition-colors ${
                    viewMode === '3d'
                      ? 'bg-[#141413] text-[#FAF9F6]'
                      : 'text-[#575651] hover:text-[#141413]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>3D World</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium transition-colors ${
                    viewMode === '2d'
                      ? 'bg-[#141413] text-[#FAF9F6]'
                      : 'text-[#575651] hover:text-[#141413]'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>2D Map</span>
                </button>
              </div>
            )}

            {progress.xp > 0 && (
              <button
                type="button"
                onClick={resetProgress}
                title="Reset local progress"
                className="border border-[#E5E3DC] bg-white p-1.5 text-[#575651] hover:border-[#141413] hover:text-[#141413]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl min-w-0 px-4 py-6 sm:px-6">
        {activeChapter ? (
          <PortalHost
            key={activeChapter.id}
            chapter={activeChapter}
            earnedScore={progress.scores[activeChapter.id] ?? 0}
            isCompleted={progress.completedChapters.includes(activeChapter.id)}
            onBack={() => setActiveChapter(null)}
            onAwardXp={awardXp}
          />
        ) : (
          <div className="flex flex-col gap-5">
            {/* Phase 1 Tracer-Bullet Quick Jump Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#575651]">
                <Compass className="h-4 w-4 text-[#D9381E]" />
                <span>
                  <strong className="text-[#141413]">Phase 1 Playable Portals:</strong> Step into Ch. 1, Ch. 9, or Ch. 13 directly or walk across the islands below.
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 9, 13].map((id) => {
                  const ch = CHAPTERS.find((item) => item.id === id);
                  if (!ch) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleEnterPortal(ch)}
                      className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F6]"
                    >
                      <Sparkles className="h-3 w-3 text-[#D9381E]" />
                      <span>
                        Ch. {ch.id}: {ch.engine === 'playground' ? 'Playground Demo' : ch.experienceTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {viewMode === '3d' ? (
              <Suspense
                fallback={
                  <div className="flex h-[480px] items-center justify-center border border-[#E5E3DC] bg-white text-sm text-[#575651]">
                    Loading 3D Science Archipelago…
                  </div>
                }
              >
                <Archipelago3D
                  progress={progress}
                  onEnterPortal={handleEnterPortal}
                  onFallback2D={() => setViewMode('2d')}
                />
              </Suspense>
            ) : (
              <Archipelago2D progress={progress} onEnterPortal={handleEnterPortal} />
            )}

            {/* 2D Mode Parity Reminder / Quick Portal Strip when in 3D */}
            {viewMode === '3d' && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleEnterPortal(ch)}
                    className="border border-[#E5E3DC] bg-white px-2.5 py-2 text-left transition-colors hover:border-[#141413]"
                  >
                    <div className="font-mono text-[10px] text-[#575651]">Ch. {ch.id}</div>
                    <div className="truncate text-xs font-medium text-[#141413]">{ch.title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
