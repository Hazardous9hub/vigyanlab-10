import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { page: 'landing' }
  | { page: 'atlas' }
  | { page: 'chapter'; chapterId: number }
  | { page: 'mcq-sprint' }
  | { page: 'pyqs' }
  | { page: 'creator' }
  | { page: 'privacy' };

function parseHash(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  if (clean === '/' || clean === '') return { page: 'landing' };
  if (clean === '/atlas') return { page: 'atlas' };
  if (clean === '/mcq-sprint') return { page: 'mcq-sprint' };
  if (clean === '/pyqs') return { page: 'pyqs' };
  if (clean === '/creator') return { page: 'creator' };
  if (clean === '/privacy') return { page: 'privacy' };
  const match = clean.match(/^\/chapter\/(\d+)$/);
  if (match) {
    const id = Number(match[1]);
    if (Number.isInteger(id) && id >= 1 && id <= 13) {
      return { page: 'chapter', chapterId: id };
    }
  }
  return { page: 'landing' };
}

function toHash(route: AppRoute): string {
  switch (route.page) {
    case 'landing':
      return '#/';
    case 'atlas':
      return '#/atlas';
    case 'mcq-sprint':
      return '#/mcq-sprint';
    case 'pyqs':
      return '#/pyqs';
    case 'creator':
      return '#/creator';
    case 'privacy':
      return '#/privacy';
    case 'chapter':
      return `#/chapter/${route.chapterId}`;
  }
}

export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((next: AppRoute) => {
    const targetHash = toHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return { route, navigateTo };
}
