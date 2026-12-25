import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { JourneyTimeline } from '../src/components/ui/EngineeringJourney';
import { ExternalLink } from '../src/components/ui/ExternalLink';
import { StatusBadge } from '../src/components/ui/StatusBadge';
import { VideoGallery } from '../src/components/ui/VideoGallery';
import { YouTubePlaylist } from '../src/components/ui/YouTubePlaylist';
import { developmentVideos } from '../src/content/videos';
import { currentStageId, engineeringJourney } from '../src/content/journey';
import {
  GEOMETRY_PANELS,
  PYLON,
  RX1,
  RX2,
  compareDistances,
  distance,
} from '../src/content/receiverGeometry';
import type { ExternalLinkConfig } from '../src/types/content';

describe('VideoGallery', () => {
  it('loads each individual video in the page only after its play button is clicked', () => {
    render(<VideoGallery />);
    expect(document.querySelector('iframe')).toBeNull();

    const [first] = developmentVideos;
    if (!first) throw new Error('Expected at least one development video');
    fireEvent.click(
      screen.getByRole('button', { name: `Load video from YouTube: ${first.title}` }),
    );

    expect(document.querySelector('iframe')).toHaveAttribute(
      'src',
      `https://www.youtube-nocookie.com/embed/${first.id}`,
    );
    expect(screen.getAllByRole('link', { name: /Watch on YouTube/ })[0]).toHaveAttribute(
      'href',
      `https://www.youtube.com/watch?v=${first.id}`,
    );
  });
});

describe('EngineeringJourney content', () => {
  it('presents eleven numbered stages in chronological order without invented dates', () => {
    expect(engineeringJourney.map((stage) => stage.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
    expect(engineeringJourney.map((stage) => stage.summary).join(' ')).not.toMatch(
      /\b(19|20)\d{2}\b/,
    );
  });

  it('keeps stage maturity separate from progress along the route', () => {
    expect(engineeringJourney.map(({ status }) => status)).toEqual([
      'Established',
      'Established',
      'In progress',
      'In progress',
      'Established',
      'In progress',
      'Planned',
      'Planned',
      'Planned',
      'Planned',
      'Planned',
    ]);
  });

  it('moves the accessible current stage and aircraft when the stage ID changes', () => {
    const { rerender } = render(<JourneyTimeline currentId="hardware-mechanical-preparation" />);
    const initiallyCurrent = screen
      .getByRole('heading', { name: 'Hardware & Mechanical Preparation' })
      .closest('li');
    expect(initiallyCurrent).toHaveAttribute('aria-current', 'step');
    expect(initiallyCurrent?.querySelector('svg path[transform="rotate(90)"]')).toBeInTheDocument();

    rerender(<JourneyTimeline currentId={currentStageId} />);
    const next = screen
      .getByRole('heading', { name: 'Hardware Integration & Bench Testing' })
      .closest('li');
    expect(initiallyCurrent).not.toHaveAttribute('aria-current');
    expect(initiallyCurrent?.querySelector('svg')).toBeNull();
    expect(next).toHaveAttribute('aria-current', 'step');
    expect(next?.querySelector('svg path[transform="rotate(90)"]')).toBeInTheDocument();
    expect(screen.getAllByText('CURRENT STAGE')).toHaveLength(1);
  });
});

describe('receiver geometry illustration', () => {
  it('keeps RX1 and RX2 equidistant from the pylon and labels each panel correctly', () => {
    expect(distance(RX1, PYLON)).toBeCloseTo(distance(RX2, PYLON), 9);
    for (const panel of GEOMETRY_PANELS) {
      expect(compareDistances(panel)).toBe(panel.relation);
    }
  });
});

describe('YouTubePlaylist', () => {
  it('inserts the privacy-enhanced playlist embed only after the visitor clicks', () => {
    render(<YouTubePlaylist />);
    expect(document.querySelector('iframe')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Load the PylonTrack playlist/ }));
    expect(document.querySelector('iframe')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/videoseries?list=PLZU4ueMlE6r4',
    );
    expect(screen.getByRole('link', { name: /Open the PylonTrack playlist/ })).toHaveAttribute(
      'href',
      'https://youtube.com/playlist?list=PLZU4ueMlE6r4',
    );
  });
});

describe('ExternalLink', () => {
  it('renders an unconfigured link without an href or clickable anchor', () => {
    const link: ExternalLinkConfig = { label: 'YouTube channel', url: '' };
    render(<ExternalLink link={link} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('(link pending)')).toBeInTheDocument();
    expect(screen.getByText('YouTube channel', { exact: false })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('renders a configured https link in a new tab with safe rel attributes', () => {
    const link: ExternalLinkConfig = { label: 'Contact', url: 'https://example.com/contact' };
    render(<ExternalLink link={link} />);

    const anchor = screen.getByRole('link', { name: /Contact/ });
    expect(anchor).toHaveAttribute('href', 'https://example.com/contact');
    expect(anchor).toHaveAttribute('target', '_blank');
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('StatusBadge', () => {
  it('shows the default label for its status and allows an override', () => {
    const { rerender } = render(<StatusBadge status="in-progress" />);
    expect(screen.getByText('In progress')).toHaveAttribute('data-status', 'in-progress');

    rerender(<StatusBadge status="in-progress" label="Current" />);
    expect(screen.getByText('Current')).toBeInTheDocument();
  });
});
