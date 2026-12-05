import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createUsageTracker,
  isProductionAnalyticsPage,
  outboundAnalyticsEvent,
  postUsage,
  simulatorAnalyticsEvent,
  umamiCollector,
  type AnalyticsEvent,
} from '../src/lib/analytics';
import { parseVisitorSnapshot } from '../src/lib/visitorStatistics';
import type { AppPath } from '../src/types/content';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('visitor analytics', () => {
  it('only admits the canonical production page when the browser is not automated', () => {
    const publicPage = new URL('https://kajakmannen.github.io/PylonTrack-Public/');
    expect(isProductionAnalyticsPage(publicPage, true, false)).toBe(true);
    expect(isProductionAnalyticsPage(publicPage, true, true)).toBe(false);
    expect(isProductionAnalyticsPage(publicPage, false, false)).toBe(false);
    for (const url of [
      'http://127.0.0.1:4173/PylonTrack-Public/',
      'http://localhost:5173/PylonTrack-Public/',
      'https://kajakmannen.github.io/other-preview/',
      'https://stage.example.com/PylonTrack-Public/',
    ]) {
      expect(isProductionAnalyticsPage(new URL(url), true, false)).toBe(false);
    }
  });

  it('counts route entries and the first Explorer interaction only after consent', () => {
    let consent = false;
    const sent = vi.fn<(path: AppPath, event?: AnalyticsEvent) => void>();
    const { trackRoute, trackEvent } = createUsageTracker((path, event) => {
      if (!consent) return false;
      sent(path, event);
      return true;
    });
    trackRoute('/accuracy-explorer');
    trackEvent('accuracy_explorer_interaction');
    expect(sent).not.toHaveBeenCalled();

    consent = true;
    trackRoute('/accuracy-explorer');
    trackRoute('/accuracy-explorer');
    trackEvent('accuracy_explorer_interaction');
    trackEvent('accuracy_explorer_interaction');
    trackRoute('/simulator');
    trackRoute('/simulator');
    trackRoute('/accuracy-explorer');
    trackEvent('accuracy_explorer_interaction');
    consent = false;
    trackEvent('youtube_clicked');

    expect(sent.mock.calls).toEqual([
      ['/accuracy-explorer', undefined],
      ['/accuracy-explorer', 'accuracy_explorer_opened'],
      ['/accuracy-explorer', 'accuracy_explorer_interaction'],
      ['/simulator', undefined],
      ['/simulator', 'simulator_opened'],
      ['/accuracy-explorer', undefined],
      ['/accuracy-explorer', 'accuracy_explorer_opened'],
      ['/accuracy-explorer', 'accuracy_explorer_interaction'],
    ]);
  });

  it('records only the requested simulator phase transitions', () => {
    expect(simulatorAnalyticsEvent('ready', 'preparing', 'training')).toBeUndefined();
    expect(simulatorAnalyticsEvent('preparing', 'racing', 'training')).toBe('training_started');
    expect(simulatorAnalyticsEvent('preparing', 'racing', 'heat')).toBe('heat_started');
    expect(simulatorAnalyticsEvent('racing', 'racing', 'heat')).toBeUndefined();
    expect(simulatorAnalyticsEvent('racing', 'ready', 'heat')).toBeUndefined();
    expect(simulatorAnalyticsEvent('racing', 'finished', 'heat')).toBe('heat_completed');
    expect(simulatorAnalyticsEvent('finished', 'finished', 'heat')).toBeUndefined();
    expect(simulatorAnalyticsEvent('racing', 'finished', 'training')).toBeUndefined();
  });

  it('classifies only HTTPS links to fundraising and YouTube hosts', () => {
    expect(outboundAnalyticsEvent(new URL('https://vibackar.se/pylonflyg'))).toBe(
      'fundraising_clicked',
    );
    expect(outboundAnalyticsEvent(new URL('https://www.youtube.com/watch?v=example'))).toBe(
      'youtube_clicked',
    );
    expect(outboundAnalyticsEvent(new URL('https://youtu.be/example'))).toBe('youtube_clicked');
    expect(outboundAnalyticsEvent(new URL('https://youtube.com.example.org/'))).toBeUndefined();
    expect(outboundAnalyticsEvent(new URL('http://vibackar.se/pylonflyg'))).toBeUndefined();
  });

  it('sends only normalised route and event data and absorbs a collector failure', async () => {
    const fetch = vi.fn().mockRejectedValue(new Error('Collector blocked'));
    vi.stubGlobal('fetch', fetch);
    const websiteId = '12345678-1234-4234-8234-123456789012';
    await postUsage(websiteId, '/simulator', 'heat_completed');
    expect(fetch).toHaveBeenCalledExactlyOnceWith(umamiCollector, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'event',
        payload: {
          website: websiteId,
          hostname: 'kajakmannen.github.io',
          url: '/PylonTrack-Public/#/simulator',
          name: 'heat_completed',
        },
      }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    });
  });
});

it('validates dated visitor snapshots and never substitutes missing counts', () => {
  const report = {
    collectionStarted: '2026-12-01',
    periodStart: '2026-12-02',
    periodEnd: '2026-12-05',
    snapshotDate: '2026-12-06',
    estimatedVisitors: 12,
  };
  expect(parseVisitorSnapshot(report)).toEqual(report);
  expect(parseVisitorSnapshot({ ...report, countriesReached: 3 })).toEqual({
    ...report,
    countriesReached: 3,
  });
  expect(parseVisitorSnapshot(null)).toBeNull();
  expect(parseVisitorSnapshot({ ...report, snapshotDate: undefined })).toBeNull();
  expect(parseVisitorSnapshot({ ...report, snapshotDate: '2026-12-04' })).toBeNull();
  expect(parseVisitorSnapshot({ ...report, estimatedVisitors: undefined })).toBeNull();
  expect(parseVisitorSnapshot({ ...report, estimatedVisitors: -1 })).toBeNull();
  expect(parseVisitorSnapshot({ ...report, periodEnd: '2027-01-05' })).toBeNull();
  expect(parseVisitorSnapshot({ ...report, periodEnd: '2026-12-32' })).toBeNull();
});
