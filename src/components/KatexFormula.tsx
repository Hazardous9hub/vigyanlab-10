import { Fragment, useMemo } from 'react';
import katex from 'katex';
import { sanitizeSciText } from '@/lib/formatChemicalMath';

interface KatexFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function KatexFormula({ latex, displayMode = false, className = '' }: KatexFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  if (displayMode) {
    return (
      <div
        className={`max-w-full overflow-x-auto py-1 text-[#141413] ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block align-middle text-[#141413] ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Renders plain text containing inline `$...$` KaTeX segments with root-cause glyph sanitization. */
export function RichTextWithMath({ text, className = '' }: { text: string; className?: string }) {
  const parts = useMemo(() => sanitizeSciText(text).split(/(\$[^$]+\$)/g), [text]);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return <KatexFormula key={idx} latex={part.slice(1, -1)} />;
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </span>
  );
}
