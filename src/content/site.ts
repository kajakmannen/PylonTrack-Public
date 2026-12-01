import type { Principle } from '../types/content';

export const siteConfig = {
  name: 'PylonTrack',
  tagline: 'Pylon-turn timing and detection research for model racing aircraft.',
  developmentState: 'Experimental engineering initiative',
  repositoryUrl: 'https://github.com/kajakmannen/PylonTrack-Public',
} as const;

export const projectInfo = {
  overview: [
    'PylonTrack is an experimental engineering initiative exploring how pylon turns in model racing could be timed and observed electronically.',
    'This website documents the public side of the project: its development state, its planned demonstrations and how people can follow along.',
  ],
  principles: [
    {
      id: 'public-only',
      title: 'Public only',
      icon: 'visibility',
      body: 'Public information only. Engineering details that are not yet public are not published here.',
    },
    {
      id: 'labelled-states',
      title: 'Labelled states',
      icon: 'labels',
      body: 'Clearly labelled development states. Nothing is presented as finished or verified unless it has been.',
    },
    {
      id: 'independent',
      title: 'Independent',
      icon: 'independence',
      body: 'Independent. This project is not certified, approved or endorsed by any external organisation.',
    },
  ] satisfies Principle[],
} as const;
