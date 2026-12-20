import { Globe2 } from 'lucide-react';
import type { ScientistEntry } from '../../types/vigyan';

interface ScientistDossierProps {
  chapterTitle: string;
  scientists: ScientistEntry[];
}

export function ScientistDossier({ chapterTitle, scientists }: ScientistDossierProps) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
        <div>
          <div className="font-mono text-xs uppercase tracking-wider text-[#575651]">
            Global &amp; Indian Scientific Heritage
          </div>
          <p className="mt-0.5 text-sm text-[#575651]">
            Discover the pioneers behind {chapterTitle}.
          </p>
        </div>
        <Globe2 className="h-5 w-5 text-[#575651]" strokeWidth={1.5} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {scientists.map((sci, idx) => (
          <article
            key={idx}
            className="flex flex-col justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#141413]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      sci.origin === 'Indian'
                        ? 'border-[#047857] bg-[#047857]/10 text-[#047857]'
                        : 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8]'
                    }`}
                  >
                    {sci.origin} Pioneer
                  </span>
                </div>
                <span className="font-mono text-xs text-[#575651]">{sci.era}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#141413]">{sci.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#575651]">{sci.contribution}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
