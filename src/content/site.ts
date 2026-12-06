import type { Principle } from '../types/content';

export const siteConfig = {
  name: 'PylonTrack',
  tagline: 'Pylon-turn timing and detection research for model racing aircraft.',
  developmentState: 'Experimental engineering initiative',
  repositoryUrl: 'https://github.com/kajakmannen/PylonTrack-Public',
} as const;

export const projectInfo = {
  overview: [
    'PylonTrack is an independent, non-commercial engineering initiative exploring how pylon turns in model racing could be timed and observed electronically.',
    'For its developer, the project is a way to learn about software, firmware, electronics and mechanical design by bringing them together in a complete system.',
    'The ambition is to develop and build one functional system for local competition and training activities.',
    'For competitions, PylonTrack aims to reduce the number of officials required through automated judging and timing.',
    'For training, the system is intended to provide automated judging feedback at all three pylons, allowing pilots to practise independently without the need for human pylon judges. Individual lap times, cut indications and turn performance measurements will help pilots analyse and improve their flying. The feedback will identify which pylon registered each cut.',
    'Both applications contribute to making RC pylon racing more accessible, easier to organise and sustainable in the long term.',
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
