import { useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { formatChemicalText, rawEquationToLatex } from '@/lib/formatChemicalMath';
import type { ChapterMeta, PdfExperimentItem } from '@/types/vigyan';
import { KatexFormula, RichTextWithMath } from '../KatexFormula';
import { ActivityStepper } from './ActivityStepper';
import { BioDiagramInspector } from './BioDiagramInspector';

interface ExperimentsDeskProps {
  chapter: ChapterMeta;
  pdfExperiments: PdfExperimentItem[];
  accent: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onLogActivity?: (activityKey: string) => void;
}

/**
 * Uses BLOCK FLOW (`space-y-4`) instead of flex-column with max-h so cards
 * NEVER get vertically crushed or clipped — 100% of every experiment renders cleanly.
 * Pill selectors wrap cleanly (`flex-wrap`) so no horizontal scrolling is required.
 */
export function ExperimentsDesk({
  chapter,
  pdfExperiments,
  accent,
  expanded,
  onToggleExpand,
  onLogActivity,
}: ExperimentsDeskProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showWalkthrough, setShowWalkthrough] = useState<'pdf' | 'animated'>('pdf');
  const loggedKeysRef = useRef<Set<string>>(new Set());

  const logOnce = (key: string) => {
    if (!onLogActivity || loggedKeysRef.current.has(key)) return;
    loggedKeysRef.current.add(key);
    onLogActivity(key);
  };

  const hasActivities = Boolean(chapter.activities && chapter.activities.length > 0);
  // Derive effective mode on render so async PDF loads never stay stuck on 'animated' or hidden
  const effectiveMode: 'pdf' | 'animated' =
    pdfExperiments.length === 0 ? 'animated' : !hasActivities ? 'pdf' : showWalkthrough;
  const safeSelectedIdx =
    pdfExperiments.length > 0 ? Math.min(selectedIdx, pdfExperiments.length - 1) : 0;
  const activeExp = pdfExperiments[safeSelectedIdx];
  const isBiology = chapter.unitId === 'biology' || chapter.id === 8;

  return (
    <aside
      className={`min-w-0 max-w-full space-y-4 ${
        expanded ? '' : 'lg:max-h-[calc(100vh-var(--nav-h,72px)-24px)] lg:overflow-y-auto lg:pr-1.5 lg:pb-6'
      }`}
    >
      {/* Desk Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[var(--journal-ink)] bg-[var(--journal-header)] px-3.5 py-2.5 shadow-[3px_3px_0_var(--journal-shadow)]">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: accent }}
          >
            <DoodleIcon name="flask" size={18} strokeWidth={3.2} className="text-white" />
          </span>
          <div>
            <div className="text-xs font-extrabold text-[var(--journal-ink)]">
              Experiments &amp; Activities
            </div>
            <div className="font-mono text-[10px] font-semibold text-[var(--journal-muted)]">
              {pdfExperiments.length} PDF • {chapter.activities?.length ?? 0} Animated
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          aria-label={expanded ? 'Restore split view' : 'Expand experiments pane'}
          className="hidden items-center gap-1 rounded-full border-2 border-[var(--journal-ink)] bg-[var(--journal-surface)] px-3 py-1 text-[11px] font-bold text-[var(--journal-ink)] lg:inline-flex"
        >
          <DoodleIcon name={expanded ? 'minimize' : 'maximize'} size={13} strokeWidth={3.2} />
          <span>{expanded ? 'Split View' : 'Expand'}</span>
        </button>
      </div>

      {/* Mode toggle when both PDF Aim/Obs/Conc & Animated Stepper exist */}
      {pdfExperiments.length > 0 && hasActivities && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setShowWalkthrough('pdf');
              const first = pdfExperiments[safeSelectedIdx];
              if (first) logOnce(first.id);
            }}
            className={`min-h-[38px] flex-1 rounded-full border-2 border-[var(--journal-ink)] px-3 py-1.5 text-xs font-bold transition-colors ${
              effectiveMode === 'pdf'
                ? 'bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                : 'bg-[var(--journal-surface)] text-[var(--journal-ink)]'
            }`}
          >
            PDF Activities ({pdfExperiments.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setShowWalkthrough('animated');
              logOnce(`animated-lab-ch${chapter.id}`);
            }}
            className={`min-h-[38px] flex-1 rounded-full border-2 border-[var(--journal-ink)] px-3 py-1.5 text-xs font-bold transition-colors ${
              effectiveMode === 'animated'
                ? 'bg-[var(--journal-ink)] text-[var(--journal-paper)]'
                : 'bg-[var(--journal-surface)] text-[var(--journal-ink)]'
            }`}
          >
            Animated Lab ({chapter.activities?.length ?? 0})
          </button>
        </div>
      )}

      {/* Interactive Well-Labelled Biology Diagrams (Ch. 5, 6, 7, 8) */}
      {isBiology && <BioDiagramInspector chapterId={chapter.id} accent={accent} />}

      {/* PDF Extracted Aim / Materials / Bold Reaction / Observation / Conclusion */}
      {effectiveMode === 'pdf' && activeExp && (
        <div className="journal-card min-w-0 max-w-full space-y-3.5 p-4 sm:p-5">
          {/* WRAPPING Activity selector pills — NO horizontal scroll needed! */}
          {pdfExperiments.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {pdfExperiments.map((exp, idx) => (
                <button
                  key={exp.id}
                  type="button"
                  aria-pressed={idx === safeSelectedIdx}
                  onClick={() => {
                    setSelectedIdx(idx);
                    logOnce(exp.id);
                  }}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                    idx === safeSelectedIdx
                      ? 'border-[var(--journal-ink)] text-white'
                      : 'border-[var(--journal-border)] bg-[var(--journal-wash)] text-[var(--journal-ink)] hover:border-[var(--journal-ink)]'
                  }`}
                  style={idx === safeSelectedIdx ? { backgroundColor: accent } : undefined}
                >
                  {exp.refLabel}
                </button>
              ))}
            </div>
          )}

          <div className="min-w-0">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
              {activeExp.refLabel} • From Notes PDF
            </span>
            <h4 className="mt-1 break-words text-sm font-extrabold leading-snug text-[var(--journal-ink)] sm:text-base">
              <RichTextWithMath text={formatChemicalText(activeExp.title)} />
            </h4>
          </div>

          <div className="rounded-xl border border-[var(--journal-rule)] bg-[var(--journal-wash)] p-3 text-xs leading-relaxed text-[var(--journal-ink)]">
            <strong>Aim: </strong>
            <RichTextWithMath text={formatChemicalText(activeExp.aim)} />
          </div>

          {activeExp.materials.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[var(--journal-muted)]">Materials:</span>
              {activeExp.materials.map((m, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] px-2.5 py-0.5 text-[11px] text-[var(--journal-ink)]"
                >
                  {m}
                </span>
              ))}
            </div>
          )}

          {/* Bolded Chemical Reaction Box */}
          {activeExp.equationRaw && (
            <div
              className="min-w-0 overflow-x-auto rounded-xl border-2 border-dashed bg-[var(--marker-blue)] px-3 py-2.5 font-extrabold"
              style={{ borderColor: accent }}
            >
              <div className="mb-1 font-mono text-[10px] uppercase tracking-wider" style={{ color: accent }}>
                Key Chemical Reaction
              </div>
              <KatexFormula latex={rawEquationToLatex(activeExp.equationRaw)} displayMode />
            </div>
          )}

          {/* Gas / Precipitate / Energy Badges */}
          {(activeExp.gasEvolved ||
            activeExp.precipitate ||
            (activeExp.energyChange && activeExp.energyChange !== 'none')) && (
            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
              {activeExp.gasEvolved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-blue)] px-2.5 py-1 text-[var(--journal-ink)]">
                  <DoodleIcon name="clouds" size={14} strokeWidth={3.2} /> Gas:{' '}
                  <RichTextWithMath text={formatChemicalText(activeExp.gasEvolved)} />
                </span>
              )}
              {activeExp.precipitate && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-amber)] px-2.5 py-1 text-[var(--journal-ink)]">
                  <DoodleIcon name="layers" size={14} strokeWidth={3.2} /> {activeExp.precipitate}
                </span>
              )}
              {activeExp.energyChange && activeExp.energyChange !== 'none' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--marker-rose)] px-2.5 py-1 text-[var(--journal-ink)]">
                  <DoodleIcon name="flame" size={14} strokeWidth={3.2} />{' '}
                  {activeExp.energyChange === 'exothermic'
                    ? 'Exothermic (Heat Released)'
                    : 'Endothermic (Heat Absorbed)'}
                </span>
              )}
            </div>
          )}

          {/* Full Procedure Steps */}
          {activeExp.steps.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
                Procedure
              </div>
              <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--journal-ink)]">
                {activeExp.steps.map((st, idx) => (
                  <li key={idx} className="break-words">
                    <RichTextWithMath text={formatChemicalText(st)} />
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Full Observation & Conclusion */}
          <div className="space-y-2.5">
            <div className="rounded-xl border border-[var(--journal-border)] bg-[var(--journal-surface)] p-3 text-xs leading-relaxed text-[var(--journal-ink)]">
              <strong className="marker-amber">Observation:</strong>{' '}
              <span className="break-words">
                <RichTextWithMath text={formatChemicalText(activeExp.observation)} />
              </span>
            </div>
            <div className="rounded-xl border-2 border-[#047857]/60 bg-[var(--marker-green)] p-3 text-xs leading-relaxed text-[var(--journal-ink)]">
              <strong className="text-[#047857]">Result / Conclusion:</strong>{' '}
              <span className="break-words">
                <RichTextWithMath text={formatChemicalText(activeExp.conclusion)} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Animated SVG Activity Walkthrough — full height, zero clipping */}
      {effectiveMode === 'animated' && hasActivities && (
        <ActivityStepper activities={chapter.activities!} accent={accent} wide={expanded} />
      )}

      {/* Bold Reaction Master Strip */}
      {chapter.reactions && chapter.reactions.length > 0 && (
        <div className="journal-card min-w-0 max-w-full space-y-2.5 p-4">
          <div className="text-xs font-extrabold text-[var(--journal-ink)]">
            <span className="marker-blue">Colour Change &amp; Gas Reference</span>
          </div>
          <div className="space-y-2.5">
            {chapter.reactions.map((rxn) => (
              <div
                key={rxn.id}
                className="min-w-0 rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] p-3 text-[11px]"
              >
                <div className="font-bold text-[var(--journal-ink)]">{rxn.title}</div>
                <div className="mt-1.5 overflow-x-auto font-bold">
                  <KatexFormula latex={rxn.equationLatex} displayMode />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-[var(--journal-ink)]"
                      style={{ backgroundColor: rxn.beforeHex ?? '#E5E7EB' }}
                    />
                    <RichTextWithMath text={formatChemicalText(rxn.colourBefore)} />
                  </span>
                  <span>→</span>
                  <span className="inline-flex items-center gap-1 font-bold">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-[var(--journal-ink)]"
                      style={{ backgroundColor: rxn.afterHex ?? accent }}
                    />
                    <RichTextWithMath text={formatChemicalText(rxn.colourAfter)} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
