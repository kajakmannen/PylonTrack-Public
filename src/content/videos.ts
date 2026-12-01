export interface DevelopmentVideo {
  readonly id: string;
  /** Title exactly as published on YouTube. */
  readonly title: string;
}

/**
 * Individually embedded development videos. Titles match the YouTube listings.
 * Add new entries here when videos are published; the complete playlist remains
 * available for everything else.
 */
export const developmentVideos: readonly DevelopmentVideo[] = [
  {
    id: 'KFaAm15u0I0',
    title: 'PylonTrack Full Heat Simulation - Three planes',
  },
  {
    id: 'uM2Yz6Ut-ac',
    title: 'PylonTrack Training Mode Simulation One plane and turn signa on each pylon',
  },
];
