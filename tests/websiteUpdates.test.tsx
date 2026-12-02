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
    const localPreview = websiteUpdates.map((update) =>
      update.id === 'accuracy-explorer' ? { ...update, publishedAt: null } : update,
    );
    render(
      <WebsiteUpdates
        updates={[
          {
            id: 'older',
            headline: 'July update',
            description: 'July changes',
            publishedAt: '2026-07-01T13:00:00+02:00',
          },
          ...localPreview.slice().reverse(),
          {
            id: 'recent',
            headline: 'December update',
            description: 'December changes',
            publishedAt: '2026-12-01T23:30:00Z',
          },
        ]}
      />,
    );

    const region = screen.getByRole('region', { name: 'Latest Updates' });
    const recent = within(region).getByRole('list', { name: 'Recent website updates' });
    expect(
      within(recent)
        .getAllByRole('heading')
        .map((heading) => heading.textContent),
    ).toEqual([
      'v1.1.0 – Accuracy Explorer now available',
      'December update',
      'v1.0.0 – PylonTrack website officially launched',
    ]);
    expect(within(region).getByText('Unpublished preview')).toBeInTheDocument();
    expect(within(region).getByRole('link')).toHaveAttribute('href', '#/accuracy-explorer');

    const summary = within(region).getByText('Full update history');
    expect(summary.parentElement).not.toHaveAttribute('open');
    fireEvent.click(summary);
    expect(summary.parentElement).toHaveAttribute('open');
    expect(within(region).getByRole('heading', { name: 'July update' })).toBeVisible();
  });
});
