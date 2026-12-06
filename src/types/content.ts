export type AppPath =
  | '/'
  | '/technology'
  | '/simulator'
  | '/accuracy-explorer'
  | '/development'
  | '/methodology'
  | '/media'
  | '/community'
  | '/support'
  | '/about';

export type RaceStatus =
  | 'complete'
  | 'established'
  | 'in-progress'
  | 'preparation'
  | 'planned'
  | 'experimental'
  | 'pending'
  | 'blocked';

export interface ExternalLinkConfig {
  label: string;
  /** Must be an absolute https URL to be active. Empty string means not yet configured. */
  url: string;
}

export interface NavItem {
  path: AppPath;
  label: string;
  description: string;
}

export type PrincipleIcon = 'visibility' | 'labels' | 'independence';

export interface Principle {
  id: string;
  title: string;
  icon: PrincipleIcon;
  body: string;
}

export interface DevelopmentPhase {
  id: string;
  title: string;
  description: string;
}

export interface Milestone {
  id: string;
  phaseId: string;
  title: string;
  status: RaceStatus;
  summary: string;
  /** Shown in the homepage summary when true. */
  featured?: boolean;
}

export interface DevelopmentUpdate {
  id: string;
  date: string;
  title: string;
  body: string;
}

export interface ProjectPhoto {
  readonly src: string;
  readonly previews: readonly { readonly src: string; readonly width: number }[];
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption: string;
}
