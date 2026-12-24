import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Pause, Play, RotateCcw, Tv } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ActivityWalkthrough, VideoLesson, VigyanProgress } from '../../types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';
import { ActivityStepper } from './ActivityStepper';
import { ChapterLessonAnimation } from './ChapterLessonAnimation';

interface VideoLessonPlayerProps {
  chapterId: number;
  lesson: VideoLesson;
  activities?: ActivityWalkthrough[];
  accent: string;
  progress: VigyanProgress;
  onAwardCheckpointXp: (checkpointId: string, xpReward: number) => void;
}

const PHET_SIM_BY_CHAPTER: Partial<Record<number, { title: string; url: string }>> = {
  1: {
    title: 'PhET: Balancing Chemical Equations',
    url: 'https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_en.html',
  },
  2: {
    title: 'PhET: pH Scale Lab',
    url: 'https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html',
  },
  3: {
    title: 'PhET: Build a Molecule',
    url: 'https://phet.colorado.edu/sims/html/build-a-molecule/latest/build-a-molecule_en.html',
  },
  4: {
    title: 'PhET: Carbon & Molecules',
    url: 'https://phet.colorado.edu/sims/html/build-a-molecule/latest/build-a-molecule_en.html',
  },
  8: {
    title: 'PhET: Natural Selection & Traits',
    url: 'https://phet.colorado.edu/sims/html/natural-selection/latest/natural-selection_en.html',
  },
  9: {
    title: 'PhET: Geometric Optics (Mirrors & Lenses)',
    url: 'https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_en.html',
  },
  10: {
    title: 'PhET: Bending Light & Prism Dispersion',
    url: 'https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_en.html',
  },
  11: {
    title: 'PhET: Circuit Construction Kit (DC)',
    url: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_en.html',
  },
  12: {
    title: 'PhET: Magnetic Field & Coil Lab',
    url: 'https://phet.colorado.edu/sims/html/faradays-law/latest/faradays-law_en.html',
  },
};

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VideoLessonPlayer({
  chapterId,
  lesson,
  activities,
  accent,
  progress,
  onAwardCheckpointXp,
}: VideoLessonPlayerProps) {
  const [activeTimeSec, setActiveTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 15>(15);
  const [playerMode, setPlayerMode] = useState<'video' | 'interactive' | 'phet'>(
    lesson.embedUrl ? 'video' : 'interactive',
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const reducedMotion = useReducedMotion();
  const phetSim = PHET_SIM_BY_CHAPTER[chapterId];

  const lastCpSec = lesson.checkpoints[lesson.checkpoints.length - 1]?.atTimeSec ?? 600;
  const totalSec = Math.max(720, lastCpSec + 120);

  // Smooth interactive playback timer for animated lesson player
  useEffect(() => {
    if (!isPlaying || (lesson.embedUrl && playerMode === 'video')) return;
    const id = window.setInterval(() => {
      setActiveTimeSec((prev) => {
        const next = prev + speedMultiplier;
        if (next >= totalSec) {
          setIsPlaying(false);
          return totalSec;
        }
        return next;
      });
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying, speedMultiplier, totalSec, lesson.embedUrl, playerMode]);

  const activeSegmentIdx = Math.max(
    0,
    lesson.chapters.reduce((foundIdx, ch, i) => (activeTimeSec >= ch.timeSec ? i : foundIdx), 0)
  );
  const activeSegment = lesson.chapters[activeSegmentIdx];
  const nearbyCheckpoint = lesson.checkpoints.find(
    (cp) => Math.abs(activeTimeSec - cp.atTimeSec) <= 45
  );

  const embedSrc = lesson.embedUrl
    ? `${lesson.embedUrl}${lesson.embedUrl.includes('?') ? '&' : '?'}start=${activeTimeSec}`
    : null;
  const youtubeWatchUrl = lesson.embedUrl
    ? lesson.embedUrl
        .replace('youtube-nocookie.com/embed/', 'youtube.com/watch?v=')
        .replace('youtube.com/embed/', 'youtube.com/watch?v=')
        .split('?')[0]
    : null;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {activities && activities.length > 0 && (
        <ActivityStepper activities={activities} accent={accent} />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
            Interactive Visual Lesson • {lesson.durationLabel}
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-[#141413]">{lesson.title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(embedSrc || phetSim) && (
            <div className="flex border border-[#E5E3DC] bg-[#FAF9F6] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPlayerMode('interactive')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 font-medium ${
                  playerMode === 'interactive'
                    ? 'bg-[#141413] text-white'
                    : 'text-[#575651] hover:text-[#141413]'
                }`}
              >
                <Play className="h-3 w-3" />
                <span>Animated Lesson</span>
              </button>
              {phetSim && (
                <button
                  type="button"
                  onClick={() => setPlayerMode('phet')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 font-medium ${
                    playerMode === 'phet'
                      ? 'bg-[#141413] text-white'
                      : 'text-[#575651] hover:text-[#141413]'
                  }`}
                >
                  <Tv className="h-3 w-3" />
                  <span>Embedded Simulation</span>
                </button>
              )}
              {embedSrc && (
                <button
                  type="button"
                  onClick={() => setPlayerMode('video')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 font-medium ${
                    playerMode === 'video' ? 'bg-[#141413] text-white' : 'text-[#575651] hover:text-[#141413]'
                  }`}
                >
                  <Tv className="h-3 w-3" />
                  <span>Video Lecture</span>
                </button>
              )}
            </div>
          )}
          <span className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] text-[#575651]">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="tabular-nums">
              {formatSeconds(activeTimeSec)} / {formatSeconds(totalSec)}
            </span>
          </span>
        </div>
      </div>

      {/* 16:9 External Embed OR Playable Animated Lesson Player */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {phetSim && playerMode === 'phet' ? (
            <div className="flex flex-col border border-[#141413] bg-white">
              <div className="aspect-video w-full overflow-hidden">
                <iframe
                  title={phetSim.title}
                  src={phetSim.url}
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-2 text-[11px] text-[#575651]">
                <span>{phetSim.title}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://sciencedemy.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Sciencedemy 3D</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.tinkercad.com/circuits"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#047857] hover:underline"
                  >
                    <span>Tinkercad Circuits</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ) : embedSrc && playerMode === 'video' ? (
            <div className="flex flex-col border border-[#141413] bg-black">
              <div className="aspect-video w-full overflow-hidden">
                <iframe
                  title={lesson.title}
                  src={embedSrc}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
              {youtubeWatchUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-[11px] text-[#575651]">
                  <span>Chapter-specific NCERT One-Shot Video Lecture</span>
                  <a
                    href={youtubeWatchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col border border-[#141413] bg-white">
              {/* Animated SVG Visual Stage */}
              <div className="drafting-grid relative aspect-video w-full overflow-hidden border-b border-[#E5E3DC] p-4">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono font-semibold"
                    style={{ color: accent }}
                  >
                    Segment {activeSegmentIdx + 1}/{lesson.chapters.length}: {activeSegment?.label ?? lesson.title}
                  </span>
                  <span className="border border-[#E5E3DC] bg-white px-2 py-0.5 font-mono text-[10px] text-[#575651]">
                    {isPlaying ? 'PLAYING' : 'PAUSED'}
                  </span>
                </div>

                <ChapterLessonAnimation
                  chapterId={chapterId}
                  segmentIdx={activeSegmentIdx}
                  isPlaying={isPlaying}
                  accent={accent}
                  reducedMotion={reducedMotion}
                />

                {/* Live Caption Bar */}
                <div className="absolute right-3 bottom-3 left-3 border border-[#141413] bg-white/95 px-3.5 py-2 text-xs text-[#141413]">
                  {nearbyCheckpoint ? (
                    <span>
                      <strong style={{ color: accent }}>Pause &amp; Predict Active:</strong>{' '}
                      <RichTextWithMath text={nearbyCheckpoint.question} />
                    </span>
                  ) : (
                    <span>
                      <strong>Topic Focus:</strong> {activeSegment?.label ?? lesson.title} — scrub or press Play to step through checkpoints below.
                    </span>
                  )}
                </div>
              </div>

              {/* Video Transport Controls */}
              <div className="flex flex-wrap items-center gap-3 bg-[#FAF9F6] px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (activeTimeSec >= totalSec) setActiveTimeSec(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 border border-[#141413] bg-[#141413] px-3 py-1.5 text-xs font-medium text-[#FAF9F6]"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play Lesson'}</span>
                </button>

                <input
                  aria-label="Lesson timeline scrubber"
                  type="range"
                  min={0}
                  max={totalSec}
                  step={10}
                  value={activeTimeSec}
                  onChange={(e) => setActiveTimeSec(Number(e.target.value))}
                  className="min-w-[120px] flex-1 accent-[#141413]"
                />

                <button
                  type="button"
                  onClick={() => setSpeedMultiplier((s) => (s === 15 ? 1 : 15))}
                  className="border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#141413] hover:border-[#141413]"
                  title="Toggle real-time 1x vs fast walkthrough speed"
                >
                  {speedMultiplier === 15 ? 'Fast Walkthrough' : '1x Real-Time'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveTimeSec(0);
                  }}
                  className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs text-[#575651] hover:border-[#141413]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Restart</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DC] bg-white px-3.5 py-2 text-[11px] text-[#575651]">
                <span>Companion 3D Labs:</span>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://sciencedemy.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Sciencedemy 3D</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://www.tinkercad.com/circuits"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#047857] hover:underline"
                  >
                    <span>Tinkercad Circuits</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Clickable Timestamp Index */}
        <div className="flex min-w-0 flex-col gap-2 border border-[#E5E3DC] bg-[#FAF9F6] p-4 lg:col-span-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#575651]">
            Chapter Timestamp Index
          </div>
          <div className="flex flex-col gap-1.5">
            {lesson.chapters.map((mark, idx) => {
              const active = activeSegmentIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveTimeSec(mark.timeSec);
                    setIsPlaying(true);
                  }}
                  className={`flex items-center justify-between gap-2 border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                      : 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]'
                  }`}
                >
                  <span className="truncate font-medium">{mark.label}</span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums opacity-80">
                    {formatSeconds(mark.timeSec)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pause & Predict Checkpoints */}
      <div className="flex min-w-0 flex-col gap-3">
        <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
          Pause &amp; Predict Checkpoints ({lesson.checkpoints.length})
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {lesson.checkpoints.map((cp) => {
            const passed = progress.checkpointsPassedIds.includes(cp.id);
            const picked = answers[cp.id];
            const highlighted = nearbyCheckpoint?.id === cp.id;

            return (
              <div
                key={cp.id}
                style={highlighted ? { borderColor: accent } : undefined}
                className={`flex min-w-0 flex-col justify-between border bg-[#FAF9F6] p-4 transition-colors ${
                  highlighted ? 'border-2 bg-white' : 'border-[#E5E3DC]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#575651]">
                    <span>At {formatSeconds(cp.atTimeSec)}</span>
                    {passed ? (
                      <span className="inline-flex items-center gap-1 text-[#047857]">
                        <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                        +{cp.xpReward} XP
                      </span>
                    ) : (
                      <span>+{cp.xpReward} XP</span>
                    )}
                  </div>
                  <p className="mt-2 text-xs font-semibold leading-snug text-[#141413]">
                    <RichTextWithMath text={cp.question} />
                  </p>

                  <div className="mt-2.5 flex flex-col gap-1.5">
                    {cp.options.map((opt, optIdx) => {
                      const isPicked = picked === optIdx;
                      const isRight = optIdx === cp.correctIndex;
                      let cls = 'border-[#E5E3DC] bg-white text-[#141413] hover:border-[#141413]';
                      if ((isPicked || passed) && isRight) {
                        cls = 'border-[#047857] bg-[#047857]/10 text-[#047857]';
                      } else if (isPicked && !isRight) {
                        cls = 'border-[#D9381E] bg-[#D9381E]/10 text-[#D9381E]';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [cp.id]: optIdx }));
                            if (isRight) {
                              onAwardCheckpointXp(cp.id, cp.xpReward);
                            }
                          }}
                          className={`border px-2.5 py-1.5 text-left text-xs transition-colors ${cls}`}
                        >
                          <RichTextWithMath text={opt} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(picked !== undefined || passed) && (
                  <div className="mt-3 border-t border-[#E5E3DC] pt-2.5 text-[11px] leading-relaxed text-[#575651]">
                    {cp.explanationLatex && (
                      <div className="mb-1.5 overflow-x-auto border border-[#E5E3DC] bg-white px-2 py-1">
                        <KatexFormula latex={cp.explanationLatex} displayMode />
                      </div>
                    )}
                    <p>
                      <RichTextWithMath text={cp.explanation} />
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
