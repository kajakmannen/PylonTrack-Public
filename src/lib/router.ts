import { useSyncExternalStore } from 'react';
import type { AppPath } from '../types/content';

export const APP_PATHS: readonly AppPath[] = [
  '/',
  '/technology',
  '/simulator',
  '/accuracy-explorer',
  '/development',
  '/methodology',
  '/media',
  '/community',
  '/support',
  '/about',
];

/** Normalises a hash such as "#/technology/?x=1" to "/technology". */
export function parseHashPath(hash: string): string {
  const withoutHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const withoutQuery = withoutHash.split('?')[0] ?? '';
  const trimmed = withoutQuery.replace(/\/+$/, '');
  if (trimmed === '') return '/';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function isAppPath(path: string): path is AppPath {
  return (APP_PATHS as readonly string[]).includes(path);
}

export function hrefFor(path: AppPath, section?: string): string {
  return section ? `#${path}?section=${encodeURIComponent(section)}` : `#${path}`;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
  };
}

function getSnapshot(): string {
  return window.location.hash;
}

function getServerSnapshot(): string {
  return '';
}

/** Returns the normalised current route path and updates on hash changes. */
export function useHashPath(): string {
  const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return parseHashPath(hash);
}
