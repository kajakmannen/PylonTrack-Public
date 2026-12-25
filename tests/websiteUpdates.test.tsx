import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EngineeringJourney } from '../src/components/ui/EngineeringJourney';
import { WebsiteUpdates } from '../src/components/ui/WebsiteUpdates';
import {
  formatPublicationDate,
  websiteUpdates,
  websiteUpdatesForView,
  type WebsiteUpdate,
} from '../src/content/websiteUpdates';

const hardwareUpdateId = 'first-verified-physical-uwb';
const hardwarePublishedAt = '2026-12-25T16:59:41Z';

const latestRelease: WebsiteUpdate = {
  id: 'latest-release',
  headline: 'Latest test release',
  description: 'Latest release summary',
  version: '2.0.0',
  publishedAt: '2026-07-11T22:15:00Z',
  details: {
    introduction: 'Architecture summary',
    highlightsTitle: 'Development highlights',
    highlights: ['First highlight', 'Second highlight'],
    closing: ['Next phase summary'],
    validationStatus: 'Validation pending',
  },
  link: { path: '/technology', label: 'Read about the technology' },
};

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
            headline: 'Older test release',
            description: 'Older release summary',
            publishedAt: '2026-07-11T21:59:00Z',
          },
          {
            id: 'date-only-release',
            headline: 'Date-only test release',
            description: 'Date-only release summary',
            publishedAt: '2026-07-12',
          },
          {
            id: 'oldest',
            headline: 'Oldest test release',
            description: 'Oldest release summary',
            publishedAt: '2026-06-15',
          },
          {
            id: 'same-day-release',
            headline: 'Earlier same-day test release',
            description: 'Same-day release summary',
            publishedAt: '2026-07-12T00:05:00+02:00',
          },
          latestRelease,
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
      'v2.0.0 – Latest test release',
      'Earlier same-day test release',
      'Date-only test release',
    ]);
    expect(
      Array.from(recent.querySelectorAll('time'), (time) => [time.dateTime, time.textContent]),
    ).toEqual([
      ['2026-07-11T22:15:00Z', '12 July 2026 at 00:15 CEST'],
      ['2026-07-12T00:05:00+02:00', '12 July 2026 at 00:05 CEST'],
      ['2026-07-12', '12 July 2026'],
    ]);
    const highlights = within(recent).getByRole('list');
    expect(
      within(highlights)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['First highlight', 'Second highlight']);
    expect(within(recent).getByText('Validation pending')).toBeVisible();
    expect(within(recent).getByRole('link', { name: 'Read about the technology' })).toHaveAttribute(
      'href',
      '#/technology',
    );

    const summary = within(region).getByText('Full update history');
    const older = within(region).getByRole('list', {
      name: 'Earlier website updates',
      hidden: true,
    });
    expect(summary.parentElement).not.toHaveAttribute('open');
    expect(older).not.toBeVisible();
    fireEvent.click(summary);
    expect(summary.parentElement).toHaveAttribute('open');
    expect(older).toBeVisible();
    expect(
      within(older)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Older test release', 'Oldest test release']);
  });

  it('labels an unpublished preview and places it before published releases', () => {
    render(
      <WebsiteUpdates
        updates={[
          latestRelease,
          {
            id: 'preview',
            headline: 'Upcoming test release',
            description: 'Preview summary',
            publishedAt: null,
          },
        ]}
      />,
    );

    const [preview] = screen.getAllByRole('article');
    expect(preview).toHaveTextContent('Upcoming test release');
    expect(preview).toHaveTextContent('Unpublished preview');
    expect(preview?.querySelector('time')).toBeNull();
  });

  it('keeps archived image details expandable and returns focus to the thumbnail', () => {
    const photo = {
      previews: [{ src: '/branding/pylontrack-logo-black.png', width: 640 }],
      src: '/branding/pylontrack-logo-reference.png',
      width: 1774,
      height: 887,
      alt: 'Logo used to test image expansion',
      caption: 'Image expansion test fixture',
    };
    const { container } = render(
      <WebsiteUpdates
        updates={[
          ...[1, 2, 3].map((number) => ({
            ...latestRelease,
            id: `release-${String(number)}`,
          })),
          {
            id: 'archived-gallery',
            headline: 'Archived gallery',
            description: 'Earlier update',
            publishedAt: '2026-07-01',
            photos: [photo],
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByText('Full update history'));
    expect(screen.getByRole('img', { name: photo.alt })).toHaveAttribute('loading', 'lazy');
    const opener = screen.getByRole('button', { name: `Enlarge image. ${photo.alt}` });
    const dialog = container.querySelector('dialog');
    if (!dialog) throw new Error('Expected the gallery dialog');
    Object.defineProperties(dialog, {
      showModal: {
        value: () => {
          dialog.open = true;
        },
      },
      close: {
        value: () => {
          dialog.open = false;
          fireEvent(dialog, new Event('close'));
        },
      },
    });

    fireEvent.click(opener);
    const detail = screen.getByRole('dialog', { name: photo.caption });
    expect(within(detail).getByRole('img', { name: photo.alt })).toHaveAttribute('src', photo.src);
    fireEvent.click(within(detail).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('has unique IDs, readable copy and valid publication dates in the production data', () => {
    const ids = websiteUpdates.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(websiteUpdates.some(({ publishedAt }) => publishedAt !== null)).toBe(true);

    for (const { id, headline, description, publishedAt } of websiteUpdates) {
      expect(id.trim()).not.toBe('');
      expect(headline.trim(), id).not.toBe('');
      expect(description.trim(), id).not.toBe('');
      if (publishedAt === null) continue;

      expect(publishedAt, id).toMatch(
        /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/,
      );
      expect(Number.isFinite(Date.parse(publishedAt)), id).toBe(true);
      const localDate = publishedAt.slice(0, 10);
      expect(new Date(localDate).toISOString().slice(0, 10), id).toBe(localDate);
    }
  });

  it('shows one v1.3.0 methodology announcement with the nine historical entries', () => {
    const historicalUpdates = websiteUpdatesForView(false).filter(
      ({ id }) => id !== hardwareUpdateId,
    );
    render(<WebsiteUpdates updates={historicalUpdates} />);

    const region = screen.getByRole('region', { name: 'Latest Updates' });
    const [announcement] = within(region).getAllByRole('article');
    expect(announcement).toHaveAttribute('id', 'website-update-development-methodology');
    if (!announcement) throw new Error('Expected the v1.3.0 announcement');
    expect(
      within(announcement).getByRole('heading', {
        name: 'v1.3.0 – Human-Led, AI-Assisted Engineering',
      }),
    ).toBeVisible();
    expect(
      within(announcement).getByRole('link', { name: 'Explore the Development Methodology' }),
    ).toHaveAttribute('href', '#/methodology');
    expect(announcement).toHaveTextContent(
      'Human expertise defines the direction. AI assists the engineering. Verification and human acceptance determine what can be trusted.',
    );
    fireEvent.click(within(region).getByText('Full update history'));
    expect(within(region).getAllByRole('article')).toHaveLength(10);
  });

  it('preserves the published update IDs and timestamps', () => {
    expect(websiteUpdatesForView(false).map(({ id, publishedAt }) => [id, publishedAt])).toEqual([
      [hardwareUpdateId, hardwarePublishedAt],
      ['development-methodology', '2026-12-06T22:33:22Z'],
      ['first-physical-bench-test-rig', '2026-12-05T20:25:19Z'],
      ['simulator-lap-timing', '2026-12-05T18:22:48Z'],
      ['visitor-statistics', '2026-12-05T08:19:29Z'],
      ['engineering-journey', '2026-12-05T07:13:38Z'],
      ['software-development-milestone', '2026-12-04T21:28:42Z'],
      ['pt-orbital', '2026-12-04T20:51:35Z'],
      ['first-embedded-firmware', '2026-12-03T16:51:21Z'],
      ['accuracy-explorer', '2026-12-02T20:59:58Z'],
      ['website-launch', '2026-12-01T12:02:04Z'],
    ]);
  });

  it('shows a single published hardware announcement with distinct dates and its links', () => {
    const publishedUpdates = websiteUpdatesForView(false);
    render(<WebsiteUpdates updates={publishedUpdates} />);
    expect(publishedUpdates.filter(({ id }) => id === hardwareUpdateId)).toHaveLength(1);
    const [announcement] = screen.getAllByRole('article');
    if (!announcement) throw new Error('Expected the hardware announcement');
    const article = within(announcement);
    expect(
      article.getByRole('heading', { name: /^v1\.3\.1 – A Christmas Milestone/ }),
    ).toBeVisible();
    expect(article.getByText(formatPublicationDate(hardwarePublishedAt))).toHaveAttribute(
      'datetime',
      hardwarePublishedAt,
    );
    expect(announcement.querySelectorAll('time')).toHaveLength(2);
    expect(article.getByText('25 December 2026')).toHaveAttribute('datetime', '2026-12-25');
    expect(
      article.getByRole('link', { name: 'Explore our development and verification methodology' }),
    ).toHaveAttribute('href', '#/methodology');
    expect(
      article.getByRole('link', { name: 'See the current Engineering Journey stage' }),
    ).toHaveAttribute('href', '#/development?section=current-stage');
    fireEvent.click(screen.getByText('Full update history'));
    expect(screen.getAllByRole('article')).toHaveLength(11);
  });

  it('limits the claims to the initial transmission and the verified single-packet bench recording', () => {
    const [announcement] = websiteUpdatesForView(true);
    const copy = JSON.stringify(announcement);
    expect(copy).toContain('On 24 December 2026');
    expect(copy).toContain('An incomplete configuration record prevented full verification');
    expect(copy).toContain('on 25 December, producing the first complete, verified recording');
    expect(copy).toContain('sent one UWB packet');
    expect(copy).toContain('identical 24-byte data');
    expect(copy).toContain('13 data frames');
    expect(copy).toContain('three independent clocks');
    expect(copy).toMatch(
      /Long-duration reliability,.+operational detection latency still require validation/,
    );
    expect(copy).toMatch(
      /Outdoor and airborne performance,.+competition readiness also remain open/,
    );
    expect(copy).not.toMatch(
      /13 (?:UWB )?packets|100% (?:packet|reliability)|(?:validated|measured) TDoA|certified|competition[- ]ready/i,
    );
  });
});

describe('Physical UWB milestone in the Engineering Journey', () => {
  it('marks bench testing current and adds a dated achievement linked to the announcement', () => {
    render(<EngineeringJourney />);
    const current = screen.getByRole('listitem', { current: 'step' });
    expect(
      within(current).getByRole('heading', { name: 'Hardware Integration & Bench Testing' }),
    ).toBeVisible();
    expect(within(current).getByText('In progress')).toBeVisible();
    const supporting = screen.getByRole('region', { name: 'Supporting achievements' });
    const hardware = within(supporting)
      .getAllByRole('article')
      .find((entry) =>
        within(entry).queryByRole('heading', { name: 'First Verified Physical UWB Communication' }),
      );
    if (!hardware) throw new Error('Expected the physical UWB achievement');
    expect(within(hardware).getByText('25 December 2026')).toHaveAttribute(
      'datetime',
      '2026-12-25',
    );
    expect(
      within(hardware).getByRole('link', { name: 'Read the Christmas milestone announcement' }),
    ).toHaveAttribute('href', '#/?section=website-update-first-verified-physical-uwb');
  });

  it('retains the original supporting achievements and the dated rig announcement link', () => {
    render(<EngineeringJourney />);
    const supporting = screen.getByRole('region', { name: 'Supporting achievements' });
    expect(
      within(supporting)
        .getAllByRole('heading', { level: 4 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'First Verified Physical UWB Communication',
      'Public Race Simulator',
      'Portable Firmware Core',
      'Virtual Hardware Lab',
      'Guided Hardware Test Environment',
      'PylonTrack Accuracy Explorer',
      'Public Website & Project Communication',
      'Official PT Orbital Visual Identity',
    ]);
    expect(
      screen.getByRole('heading', { name: 'First Physical Bench Test Rig Assembled' }),
    ).toBeVisible();
    expect(screen.getByText('5 December 2026', { exact: true })).toHaveAttribute(
      'datetime',
      '2026-12-05',
    );
    expect(
      screen.getByRole('link', { name: 'Read the bench-test rig announcement' }),
    ).toHaveAttribute('href', '#/?section=website-update-first-physical-bench-test-rig');
  });
});
