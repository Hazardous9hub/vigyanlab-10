import { useState } from 'react';
import { CheckCircle2, Clock, PlayCircle } from 'lucide-react';
import type { VideoLesson, VigyanProgress } from '../../types/vigyan';
import { KatexFormula } from '../KatexFormula';

interface VideoLessonPlayerProps {
  lesson: VideoLesson;
  accent: string;
  progress: VigyanProgress;
  onAwardCheckpointXp: (checkpointId: string, xpReward: number) => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VideoLessonPlayer({
  lesson,
  accent,
  progress,
  onAwardCheckpointXp,
}: VideoLessonPlayerProps) {
  const [activeTimeSec, setActiveTimeSec] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const embedSrc = lesson.embedUrl
    ? `${lesson.embedUrl}${lesson.embedUrl.includes('?') ? '&' : '?'}start=${activeTimeSec}`
    : null;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
            Video-Based Learning • {lesson.durationLabel}
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-[#141413]">{lesson.title}</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] text-[#575651]">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Active Marker: {formatSeconds(activeTimeSec)}</span>
        </span>
      </div>

      {/* 16:9 Embed or Syllabus-Ready Placeholder */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {embedSrc ? (
            <div className="aspect-video w-full overflow-hidden border border-[#141413] bg-black">
              <iframe
                title={lesson.title}
                src={embedSrc}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="drafting-grid flex aspect-video w-full flex-col items-center justify-center border border-[#141413] p-6 text-center">
              <PlayCircle className="h-9 w-9" style={{ color: accent }} strokeWidth={1.5} />
              <div className="mt-3 font-mono text-[11px] uppercase tracking-widest text-[#575651]">
                Syllabus-Ready Video Slot (youtube-nocookie.com)
              </div>
              <h4 className="mt-1 text-sm font-semibold text-[#141413]">{lesson.title}</h4>
              <p className="mt-1.5 max-w-md text-xs text-[#575651]">
                Select any chapter timestamp on the right to jump to its concept segment, and complete the Pause &amp; Predict checkpoints below to earn XP.
              </p>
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
              const active = activeTimeSec === mark.timeSec;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTimeSec(mark.timeSec)}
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

            return (
              <div
                key={cp.id}
                className="flex min-w-0 flex-col justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-4"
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
                    {cp.question}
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
                          {opt}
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
                    <p>{cp.explanation}</p>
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
