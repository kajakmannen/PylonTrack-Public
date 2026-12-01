import type { ExternalLinkConfig } from '../types/content';

/** A link is active only when it is an absolute https URL. */
export function isConfiguredUrl(url: string): boolean {
  if (url.trim() === '') return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isConfiguredLink(link: ExternalLinkConfig): boolean {
  return isConfiguredUrl(link.url);
}
