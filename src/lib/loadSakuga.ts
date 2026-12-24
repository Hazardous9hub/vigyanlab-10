export type SakugaWidgetName = 'button' | 'star-rating' | 'segmented';

const loadingPromises = new Map<SakugaWidgetName, Promise<void>>();

/** Tune loaded Sakuga VFX canvas particles to archival ink + cobalt accents. */
function applyArchivalSakugaTune(): void {
  const fx = window.SakugaFX;
  if (!fx) return;
  fx.tune.theme = 'Manga Ink';
  fx.tune.accent = '#1D4ED8';
  fx.tune.sfxSize = 0.85;
  fx.tune.fxScale = 0.85;
  fx.applyTune?.();
}

/** Lazily load standalone Sakuga VFX custom element scripts using import.meta.env.BASE_URL. */
export function ensureSakugaLoaded(widgets: ReadonlyArray<SakugaWidgetName>): Promise<void> {
  const base = import.meta.env.BASE_URL;

  const jobs = widgets.map((name) => {
    const tag = `sakuga-${name}`;
    if (customElements.get(tag)) {
      applyArchivalSakugaTune();
      return Promise.resolve();
    }

    const existing = loadingPromises.get(name);
    if (existing) return existing;

    const promise = new Promise<void>((resolve) => {
      const existingScript = document.querySelector<HTMLScriptElement>(
        `script[data-sakuga-widget="${name}"]`
      );
      if (existingScript) {
        existingScript.addEventListener('load', () => {
          applyArchivalSakugaTune();
          resolve();
        }, { once: true });
        existingScript.addEventListener('error', () => resolve(), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.dataset.sakugaWidget = name;
      script.src = `${base}sakuga-vfx/${name}.js`;
      script.async = true;
      script.addEventListener('load', () => {
        applyArchivalSakugaTune();
        resolve();
      }, { once: true });
      script.addEventListener('error', () => resolve(), { once: true });
      document.head.appendChild(script);
    });

    loadingPromises.set(name, promise);
    return promise;
  });

  return Promise.all(jobs).then(() => undefined);
}
