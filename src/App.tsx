import { useEffect, type ComponentType } from 'react';
import { SiteLayout } from './components/layout/SiteLayout';
import { useHashPath, isAppPath } from './lib/router';
import { trackOutboundClick, trackRoute } from './lib/analytics';
import { HomePage } from './pages/HomePage';
import { TechnologyPage } from './pages/TechnologyPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { AccuracyExplorerPage } from './pages/AccuracyExplorerPage';
import { DevelopmentPage } from './pages/DevelopmentPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { MediaPage } from './pages/MediaPage';
import { CommunityPage } from './pages/CommunityPage';
import { SupportPage } from './pages/SupportPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { siteConfig } from './content/site';
import { methodology } from './lib/methodology';
import type { AppPath } from './types/content';

interface RouteDefinition {
  component: ComponentType;
  title: string;
  description: string;
}

const routes: Record<AppPath, RouteDefinition> = {
  '/': {
    component: HomePage,
    title: 'Home',
    description:
      'PylonTrack is an experimental engineering initiative exploring electronic pylon-turn judging for model racing aircraft.',
  },
  '/technology': {
    component: TechnologyPage,
    title: 'How it works',
    description:
      'How PylonTrack approaches electronic pylon judging, and what the public demonstration does and does not show.',
  },
  '/simulator': {
    component: SimulatorPage,
    title: 'Live Simulator',
    description:
      'A conceptual public demonstration of a pylon race with turn lamps, cuts, judging planes and printable time slips.',
  },
  '/accuracy-explorer': {
    component: AccuracyExplorerPage,
    title: 'Accuracy Explorer',
    description:
      'Explore how flight conditions and assumed timing error affect a theoretical pylon crossing.',
  },
  '/development': {
    component: DevelopmentPage,
    title: 'Development',
    description: 'Public milestones and development updates for the PylonTrack initiative.',
  },
  '/methodology': {
    component: MethodologyPage,
    title: methodology.page.title,
    description:
      'How PylonTrack combines human technical leadership, AI-assisted engineering and verification, with findings from its approved engineering audit.',
  },
  '/media': {
    component: MediaPage,
    title: 'Videos',
    description: 'Project videos from the PylonTrack development playlist on YouTube.',
  },
  '/community': {
    component: CommunityPage,
    title: 'Community',
    description: 'Follow PylonTrack, join the Swedish pylon community group and find useful links.',
  },
  '/support': {
    component: SupportPage,
    title: 'Support',
    description: 'Support the PylonTrack development work through the ViBackar campaign.',
  },
  '/about': {
    component: AboutPage,
    title: 'About',
    description: 'About the PylonTrack initiative, its development state and its independence.',
  },
};

export function App() {
  const path = useHashPath();
  const route = isAppPath(path) ? routes[path] : undefined;
  const Page = route?.component ?? NotFoundPage;
  const pageTitle = route
    ? `${route.title} · ${siteConfig.name}`
    : `Not found · ${siteConfig.name}`;
  const pageDescription = route?.description ?? siteConfig.tagline;

  useEffect(() => {
    document.title = pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', pageDescription);
  }, [pageTitle, pageDescription]);

  useEffect(() => {
    trackRoute(path);
  }, [path]);

  useEffect(() => {
    document.addEventListener('click', trackOutboundClick);
    document.addEventListener('auxclick', trackOutboundClick);
    return () => {
      document.removeEventListener('click', trackOutboundClick);
      document.removeEventListener('auxclick', trackOutboundClick);
    };
  }, []);

  return (
    <SiteLayout>
      <Page />
    </SiteLayout>
  );
}
