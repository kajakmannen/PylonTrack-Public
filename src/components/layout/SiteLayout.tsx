import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useHashPath } from '../../lib/router';
import { SiteBackground } from './SiteBackground';

interface SiteLayoutProps {
  children: ReactNode;
}

/** The simulator keeps its own opaque surfaces and receives no shared artwork. */
const SIMULATOR_PATH = '/simulator';

/** Shared shell for every route: navigation, page content and footer. */
export function SiteLayout({ children }: SiteLayoutProps) {
  const currentPath = useHashPath();
  const isPublicSite = currentPath !== SIMULATOR_PATH;

  return (
    <div
      className={
        isPublicSite
          ? 'public-site relative isolate flex min-h-dvh flex-col'
          : 'flex min-h-dvh flex-col bg-graphite-900'
      }
    >
      {isPublicSite && <SiteBackground />}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-signal-cyan focus:px-4 focus:py-2 focus:text-graphite-950"
      >
        Skip to content
      </a>
      <Navbar currentPath={currentPath} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
