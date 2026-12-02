import type { AppPath } from '../types/content';

export interface WebsiteUpdate {
  id: string;
  version?: string;
  headline: string;
  description: string;
  // Use an ISO timestamp with an offset for releases, an ISO date for historical entries
  // with an unknown time, or null until publication.
  publishedAt: string | null;
  link?: { path: AppPath; label: string };
}

export const websiteUpdates: readonly WebsiteUpdate[] = [
  {
    id: 'accuracy-explorer',
    version: '1.1.0',
    headline: 'Accuracy Explorer now available',
    description:
      'Explore how flight geometry and assumed measurement uncertainty influence theoretical detection accuracy.',
    publishedAt: '2026-12-02T20:59:58Z',
    link: { path: '/accuracy-explorer', label: 'Open the Accuracy Explorer' },
  },
  {
    id: 'website-launch',
    version: '1.0.0',
    headline: 'PylonTrack website officially launched',
    description:
      'Launch of the public PylonTrack website, interactive race simulator, project information and development roadmap.',
    publishedAt: '2026-12-01T12:02:04Z',
  },
];

const timeZone = 'Europe/Stockholm';
const localDay = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' });
const displayDate = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const displayTimestamp = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'short',
});

export function formatPublicationDate(value: string): string {
  return (value.includes('T') ? displayTimestamp : displayDate).format(new Date(value));
}

export function latestFirst(updates: readonly WebsiteUpdate[]): WebsiteUpdate[] {
  return [...updates].sort(({ publishedAt: first }, { publishedAt: second }) => {
    if (first === null) return second === null ? 0 : -1;
    if (second === null) return 1;
    const firstHasTime = first.includes('T');
    const secondHasTime = second.includes('T');
    if (firstHasTime && secondHasTime) return Date.parse(second) - Date.parse(first);
    const firstDay = firstHasTime ? localDay.format(new Date(first)) : first;
    const secondDay = secondHasTime ? localDay.format(new Date(second)) : second;
    return secondDay.localeCompare(firstDay) || Number(secondHasTime) - Number(firstHasTime);
  });
}
