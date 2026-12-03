import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WebsiteUpdates } from '../src/components/ui/WebsiteUpdates';
import { formatPublicationDate, websiteUpdates } from '../src/content/websiteUpdates';

describe('Home page website update log', () => {
  it('uses the Swedish local date, time and seasonal zone, preserving date-only entries', () => {
    expect(formatPublicationDate('2026-12-01')).toBe('1 December 2026');
    expect(formatPublicationDate('2026-12-01T23:15:00Z')).toBe('2 December 2026 at 00:15 CET');
    expect(formatPublicationDate('2026-07-01T12:15:00Z')).toBe('1 July 2026 at 14:15 CEST');
  });

  it('shows the latest three entries first and expands to reveal older history', () => {
    render(
      <WebsiteUpdates
        updates={[
          {
            id: 'older',
            headline: 'July update',
            description: 'July changes',
            publishedAt: '2026-07-01T13:00:00+02:00',
          },
          ...[...websiteUpdates].reverse(),
          {
            id: 'preview',
            headline: 'Upcoming update',
            description: 'Upcoming changes',
            publishedAt: null,
          },
        ]}
      />,
    );

    const region = screen.getByRole('region', { name: 'Latest Updates' });
    const recent = within(region).getByRole('list', { name: 'Recent website updates' });
    expect(
      within(recent)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'Upcoming update',
      'First Embedded Firmware Successfully Built',
      'v1.1.0 – Accuracy Explorer now available',
    ]);
    const highlights = within(recent).getByRole('list');
    expect(within(highlights).getAllByRole('listitem')).toHaveLength(6);
    expect(within(recent).getByText('Physical hardware validation remains pending.')).toBeVisible();
    expect(within(region).getByText('Unpublished preview')).toBeInTheDocument();
    expect(within(region).getByRole('link')).toHaveAttribute('href', '#/accuracy-explorer');

    const summary = within(region).getByText('Full update history');
    expect(summary.parentElement).not.toHaveAttribute('open');
    fireEvent.click(summary);
    expect(summary.parentElement).toHaveAttribute('open');
    expect(
      within(region).getByRole('heading', { name: /PylonTrack website officially launched/ }),
    ).toBeVisible();
    expect(within(region).getByRole('heading', { name: 'July update' })).toBeVisible();
  });
});
