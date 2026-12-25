import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { ensureSakugaLoaded } from '@/lib/loadSakuga';
import type { SakugaButtonElement, SakugaStarRatingElement } from '@/types/sakuga';

interface ChapterFeedbackBarProps {
  chapterId: number;
  accent: string;
  currentBestScore: number;
  onBonusXp: (xp: number) => void;
  onSubmitRating?: (stars: number) => void;
}

/** Relocated from homepage InteractiveShowcaseBand into each chapter studio. */
export function ChapterFeedbackBar({
  chapterId,
  accent,
  currentBestScore,
  onBonusXp,
  onSubmitRating,
}: ChapterFeedbackBarProps) {
  const [stars, setStars] = useState(4);
  const [claimed, setClaimed] = useState(false);
  const [awardedDelta, setAwardedDelta] = useState(0);
  const ratingRef = useRef<SakugaStarRatingElement | null>(null);
  const btnRef = useRef<SakugaButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    void ensureSakugaLoaded(['star-rating', 'button']).then(() => {
      if (!active) return;
      if (ratingRef.current && ratingRef.current.isConnected && ratingRef.current.value === 0) {
        ratingRef.current.value = 4;
      }
    });
    return () => {
      active = false;
    };
  }, [chapterId]);

  useEffect(() => {
    const ratingEl = ratingRef.current;
    const btnEl = btnRef.current;
    const onStar = (e: Event) => {
      const detail = (e as CustomEvent<{ value?: number }>).detail;
      if (typeof detail?.value === 'number') setStars(detail.value);
    };
    const onClaim = () => {
      btnEl?.done?.(1.3);
      if (!claimed) {
        const delta = Math.max(0, 10 - currentBestScore);
        setAwardedDelta(delta);
        setClaimed(true);
        if (delta > 0) onBonusXp(10);
        onSubmitRating?.(stars);
      }
    };
    ratingEl?.addEventListener('change', onStar);
    btnEl?.addEventListener('click', onClaim);
    return () => {
      ratingEl?.removeEventListener('change', onStar);
      btnEl?.removeEventListener('click', onClaim);
    };
  }, [claimed, currentBestScore, stars, onBonusXp, onSubmitRating]);

  const sakugaStyle: CSSProperties = {
    ['--sk-card' as string]: 'var(--journal-surface)',
    ['--sk-ink' as string]: 'var(--journal-ink)',
    ['--sk-soft' as string]: 'var(--journal-wash)',
    ['--sk-pri' as string]: accent,
    ['--sk-acc' as string]: accent,
    ['--sk-bw' as string]: '2px',
    ['--sk-r' as string]: '999px',
    ['--sk-sh' as string]: '2px 2px 0 var(--journal-shadow)',
    ['--sk-btn-sh' as string]: '2px 2px 0 var(--journal-shadow)',
  };

  return (
    <div
      style={sakugaStyle}
      className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <DoodleIcon name="thumbs-up" size={22} strokeWidth={3.2} className="shrink-0 text-[#B45309]" />
        <div className="text-xs">
          <div className="font-bold text-[var(--journal-ink)]">Rate Chapter {chapterId} Clarity</div>
          <div className="text-[var(--journal-muted)] tabular-nums">Self-check confidence: {stars}/5</div>
        </div>
        <sakuga-star-rating ref={ratingRef} aria-label="Rate chapter clarity" />
      </div>

      <sakuga-button ref={btnRef} type="button">
        {claimed
          ? awardedDelta > 0
            ? `Bonus Saved (+${awardedDelta} XP)`
            : 'Rating Saved — Thanks!'
          : currentBestScore < 10
            ? `Claim +${10 - currentBestScore} Study XP`
            : 'Save Clarity Rating'}
      </sakuga-button>
    </div>
  );
}
