import { useState } from 'react';
import { Loupe } from '@lucasmarkes/hairline/react';
import { Award, Compass, FlaskConical, RotateCcw } from 'lucide-react';
import { Archipelago2D } from './components/Archipelago2D';
import { PortalHost } from './components/PortalHost';
import { CHAPTERS } from './data/curriculum';
import { useProgress } from './hooks/useProgress';
import type { ChapterMeta } from './types/vigyan';

export function App() {
  const [activeChapter, setActiveChapter] = useState<ChapterMeta | null>(null);
  const {
    progress,
    markVisited,
    markSlideRead,
    awardCheckpointXp,
    awardChapterXp,
    resetProgress,
  } = useProgress();

  const handleEnterChapter = (chapter: ChapterMeta) => {
    markVisited(chapter.id);
    setActiveChapter(chapter);
  };

  const featuredChapters = CHAPTERS.filter((ch) => ch.hasNativeLab || ch.engine === 'playground');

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
                <span>CBSE Class 10 Science (2026–27)</span>
                <span>•</span>
                <span>5 Units / 13 Chapters</span>
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-[#141413] sm:text-xl">
                VigyanLab 10 — Interactive Science Studio
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs">
              <Award className="h-3.5 w-3.5 text-[#047857]" strokeWidth={1.5} />
              <span className="font-mono font-semibold tabular-nums">{progress.xp} XP</span>
              <span className="text-[#E5E3DC]">|</span>
              <span className="font-mono text-[#575651] tabular-nums">
                {progress.completedChapters.length}/13 Completed
              </span>
            </div>

            {progress.xp > 0 && (
              <button
                type="button"
                onClick={resetProgress}
                title="Reset local progress"
                aria-label="Reset local progress"
                className="border border-[#E5E3DC] bg-white p-1.5 text-[#575651] hover:border-[#141413] hover:text-[#141413]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl min-w-0 px-4 py-6 sm:px-6">
        {activeChapter ? (
          <PortalHost
            key={activeChapter.id}
            chapter={activeChapter}
            progress={progress}
            onBack={() => setActiveChapter(null)}
            onMarkSlideRead={markSlideRead}
            onAwardCheckpointXp={awardCheckpointXp}
            onAwardChapterXp={awardChapterXp}
          />
        ) : (
          <div className="flex min-w-0 flex-col gap-5">
            {/* Interactive Labs & Games Quick Jump Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#575651]">
                <Compass className="h-4 w-4 shrink-0 text-[#D9381E]" strokeWidth={1.5} />
                <span>
                  <strong className="text-[#141413]">Featured Interactive Labs &amp; Games:</strong>{' '}
                  Launch directly or explore all 13 chapters on the 2D Science Atlas below.
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {featuredChapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleEnterChapter(ch)}
                    className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F6]"
                  >
                    <FlaskConical className="h-3 w-3 text-[#D9381E]" strokeWidth={1.5} />
                    <span>
                      Ch. {ch.id}: {ch.experienceTitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Archipelago2D progress={progress} onEnterChapter={handleEnterChapter} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
