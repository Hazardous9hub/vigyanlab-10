import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface SakugaButtonElement extends HTMLElement {
  disabled: boolean;
  impact: () => void;
  done: (hold?: number) => void;
}

export interface SakugaStarRatingElement extends HTMLElement {
  value: number;
  simulateFiveStar: () => void;
}

export interface SakugaSegmentedElement extends HTMLElement {
  select: (index: number) => void;
}

export interface SakugaFXGlobal {
  version: number;
  paused: boolean;
  tune: {
    fxScale: number;
    stiffness: number;
    onTwos: boolean;
    sfxSize: number;
    accent: string;
    theme: string;
  };
  applyTune?: () => void;
}

declare global {
  interface Window {
    SakugaFX?: SakugaFXGlobal;
  }
}

type SakugaHTMLProps<T extends HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'sakuga-button': SakugaHTMLProps<SakugaButtonElement> & {
        variant?: 'primary' | 'secondary';
        disabled?: boolean;
        type?: 'button' | 'submit' | 'reset';
      };
      'sakuga-star-rating': SakugaHTMLProps<SakugaStarRatingElement> & {
        value?: number;
      };
      'sakuga-segmented': SakugaHTMLProps<SakugaSegmentedElement> & {
        options?: string;
        value?: string;
      };
    }
  }
}
