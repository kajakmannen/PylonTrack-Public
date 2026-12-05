import { analyticsConfig } from '../content/analytics';
import type { SessionState } from '../simulator/race';
import type { SimulatorMode } from '../simulator/scenarios';
import type { AppPath } from '../types/content';
import { isAppPath, parseHashPath } from './router';

export const productionOrigin = 'https://kajakmannen.github.io';
export const productionPath = '/PylonTrack-Public/';
export const umamiCollector = 'https://gateway.umami.is/api/send';
const preferenceKey = 'pylontrack-analytics-consent';

export type AnalyticsEvent =
  | 'simulator_opened'
  | 'training_started'
  | 'heat_started'
  | 'heat_completed'
  | 'accuracy_explorer_opened'
  | 'accuracy_explorer_interaction'
  | 'fundraising_clicked'
  | 'youtube_clicked';

export function isProductionAnalyticsPage(
  location: Pick<Location, 'origin' | 'pathname'>,
  production: boolean,
  automated: boolean,
): boolean {
  return (
    production &&
    !automated &&
    location.origin === productionOrigin &&
    location.pathname === productionPath
  );
}

export function analyticsAvailable(): boolean {
  return (
    isProductionAnalyticsPage(window.location, import.meta.env.PROD, navigator.webdriver) &&
    navigator.doNotTrack !== '1' &&
    /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(analyticsConfig.websiteId) &&
    analyticsConfig.controllerName.trim() !== '' &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(analyticsConfig.privacyContact)
  );
}

let temporaryConsent: boolean | undefined;

export function hasAnalyticsConsent(): boolean {
  if (!analyticsAvailable()) return false;
  if (temporaryConsent !== undefined) return temporaryConsent;
  try {
    return window.localStorage.getItem(preferenceKey) === 'granted';
  } catch {
    return false;
  }
}

export function setAnalyticsConsent(granted: boolean): void {
  if (!analyticsAvailable()) return;
  try {
    window.localStorage.setItem(preferenceKey, granted ? 'granted' : 'declined');
    temporaryConsent = undefined;
  } catch {
    temporaryConsent = granted;
  }
  if (granted) trackRoute(parseHashPath(window.location.hash));
}

export async function postUsage(websiteId: string, path: AppPath, name?: AnalyticsEvent) {
  const payload = {
    website: websiteId,
    hostname: new URL(productionOrigin).hostname,
    url: `${productionPath}#${path}`,
    ...(name ? { name } : {}),
  };
  try {
    await fetch(umamiCollector, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'event', payload }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    });
  } catch {
    // A blocked or unavailable collector must not interrupt the website.
  }
}

export function createUsageTracker(emit: (path: AppPath, event?: AnalyticsEvent) => boolean) {
  let path: AppPath | undefined;
  let pageviewSent = false;
  let explorerInteractionSent = false;

  function trackRoute(value: string) {
    const next = isAppPath(value) ? value : undefined;
    if (path !== next) {
      path = next;
      pageviewSent = false;
      explorerInteractionSent = false;
    }
    if (!path || pageviewSent || !emit(path)) return;
    pageviewSent = true;
    if (path === '/simulator') emit(path, 'simulator_opened');
    if (path === '/accuracy-explorer') emit(path, 'accuracy_explorer_opened');
  }

  function trackEvent(event: AnalyticsEvent) {
    if (!path) return;
    if (event === 'accuracy_explorer_interaction') {
      if (path === '/accuracy-explorer' && !explorerInteractionSent) {
        explorerInteractionSent = emit(path, event);
      }
      return;
    }
    emit(path, event);
  }

  return { trackRoute, trackEvent };
}

export const { trackRoute, trackEvent } = createUsageTracker((path, event) => {
  if (!hasAnalyticsConsent()) return false;
  void postUsage(analyticsConfig.websiteId, path, event);
  return true;
});

export function simulatorAnalyticsEvent(
  previous: SessionState['phase'],
  phase: SessionState['phase'],
  mode: SimulatorMode,
): AnalyticsEvent | undefined {
  if (previous === 'preparing' && phase === 'racing') {
    return mode === 'training' ? 'training_started' : 'heat_started';
  }
  if (previous === 'racing' && phase === 'finished' && mode === 'heat') return 'heat_completed';
  return undefined;
}

export function outboundAnalyticsEvent(url: URL): AnalyticsEvent | undefined {
  if (url.protocol !== 'https:') return;
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'vibackar.se') return 'fundraising_clicked';
  if (host === 'youtube.com' || host === 'youtu.be') return 'youtube_clicked';
  return undefined;
}

export function trackOutboundClick(event: MouseEvent): void {
  if (!event.isTrusted || event.defaultPrevented || event.button > 1) return;
  const link =
    event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link) return;
  try {
    const name = outboundAnalyticsEvent(new URL(link.href, window.location.href));
    if (name) trackEvent(name);
  } catch {
    // An invalid destination is not an analytics event.
  }
}
