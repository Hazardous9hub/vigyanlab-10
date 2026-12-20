import { useMemo } from 'react';
import katex from 'katex';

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
