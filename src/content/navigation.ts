import type { NavItem } from '../types/content';

export const navItems: readonly NavItem[] = [
  { path: '/', label: 'Home', description: 'Overview of the initiative' },
  {
    path: '/technology',
    label: 'How it works',
    description: 'How electronic pylon judging is approached',
  },
  { path: '/simulator', label: 'Live Simulator', description: 'Conceptual race demonstration' },
  {
    path: '/accuracy-explorer',
    label: 'Accuracy Explorer',
    description: 'Explore theoretical pylon-crossing uncertainty',
  },
  { path: '/development', label: 'Development', description: 'Milestones and updates' },
  { path: '/media', label: 'Videos', description: 'Project videos on YouTube' },
  { path: '/community', label: 'Community', description: 'Follow and get involved' },
  { path: '/about', label: 'About', description: 'About the project and its status' },
];
