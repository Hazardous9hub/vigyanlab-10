import { DoodleIcon } from '@oreo-design/doodle-icons';
import type { ScientistEntry } from '../../types/vigyan';

interface ScientistDossierProps {
  chapterTitle: string;
  scientists: ScientistEntry[];
}

export function ScientistDossier({ chapterTitle, scientists }: ScientistDossierProps) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--journal-border)] pb-3">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--journal-muted)]">
            Global &amp; Indian Scientific Heritage
          </div>
          <p className="mt-0.5 text-xs text-[var(--journal-muted)] sm:text-sm">
            Meet the pioneers behind <span className="marker-amber font-bold text-[var(--journal-ink)]">{chapterTitle}</span>.
          </p>
        </div>
        <DoodleIcon name="globe" size={26} strokeWidth={3.2} className="shrink-0 text-[#1D4ED8]" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {scientists.map((sci, idx) => (
          <article key={idx} className="journal-card flex flex-col justify-between p-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--journal-ink)] font-mono text-[11px] font-bold text-[var(--journal-paper)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white ${
                      sci.origin === 'Indian' ? 'bg-[#047857]' : 'bg-[#1D4ED8]'
                    }`}
                  >
                    {sci.origin}
                  </span>
                </div>
                <span className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-wash)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--journal-muted)]">
                  {sci.era}
                </span>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-[var(--journal-ink)]">{sci.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--journal-muted)] sm:text-[13px]">
                {sci.contribution}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
