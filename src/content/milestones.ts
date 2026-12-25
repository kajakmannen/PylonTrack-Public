import type { DevelopmentPhase, Milestone } from '../types/content';

/**
 * Development dashboard data for the physical PylonTrack system.
 * Statuses are owner-reviewed milestone states, not completion percentages.
 * Update the status values here as the project progresses.
 */
export const developmentPhases: readonly DevelopmentPhase[] = [
  {
    id: 'concept-simulation',
    title: 'Concept and simulation',
    description:
      'Architecture definition and a public conceptual simulator that demonstrates the race timing logic in software.',
  },
  {
    id: 'hardware-firmware',
    title: 'Hardware and firmware development',
    description:
      'Selection of the UWB hardware approach, firmware development, procurement preparation and regulatory investigation.',
  },
  {
    id: 'prototype-bench',
    title: 'Prototype and bench testing',
    description:
      'Building a physical prototype and testing it on the bench, before any flight testing.',
  },
  {
    id: 'flight-testing',
    title: 'Flight testing',
    description:
      'Testing with real aircraft, first with a single aircraft and then with several aircraft.',
  },
  {
    id: 'system-integration',
    title: 'System integration',
    description: 'Combining the subsystems into one complete timing and judging system.',
  },
  {
    id: 'competition-validation',
    title: 'Competition validation',
    description: 'Validation of the complete system against pylon racing competition requirements.',
  },
];

export const nextMajorMilestone = 'Repeated UWB transmission and receiver clock compensation';

export const milestones: readonly Milestone[] = [
  {
    id: 'system-concept',
    phaseId: 'concept-simulation',
    title: 'System concept and architecture',
    status: 'established',
    summary: 'The overall system concept and architecture are established.',
    featured: true,
  },
  {
    id: 'public-simulator',
    phaseId: 'concept-simulation',
    title: 'Public interactive simulator',
    status: 'complete',
    summary:
      'A conceptual software demonstration. It does not validate physical hardware or detection.',
    featured: true,
  },
  {
    id: 'firmware',
    phaseId: 'hardware-firmware',
    title: 'Firmware development',
    status: 'in-progress',
    summary:
      'Custom-developed firmware demonstrated single-packet UWB communication on the bench. Firmware development continues.',
    featured: true,
  },
  {
    id: 'uwb-hardware-selection',
    phaseId: 'hardware-firmware',
    title: 'UWB hardware selection',
    status: 'established',
    summary: 'The UWB hardware selection is established.',
    featured: true,
  },
  {
    id: 'hardware-procurement',
    phaseId: 'hardware-firmware',
    title: 'Hardware procurement',
    status: 'preparation',
    summary: 'Preparation for hardware procurement is ongoing.',
  },
  {
    id: 'regulatory-investigations',
    phaseId: 'hardware-firmware',
    title: 'Regulatory investigations',
    status: 'in-progress',
    summary: 'Regulatory investigations are in progress. No regulatory approval is claimed.',
  },
  {
    id: 'physical-prototype',
    phaseId: 'prototype-bench',
    title: 'Physical prototype',
    status: 'planned',
    summary: 'Planned.',
  },
  {
    id: 'bench-testing',
    phaseId: 'prototype-bench',
    title: 'Bench testing',
    status: 'in-progress',
    summary:
      'The Christmas Day indoor communication test produced a complete verified recording. Timing and repeatability measurements are upcoming.',
  },
  {
    id: 'initial-flight-testing',
    phaseId: 'flight-testing',
    title: 'Initial flight testing',
    status: 'planned',
    summary: 'Planned.',
  },
  {
    id: 'multi-aircraft-validation',
    phaseId: 'flight-testing',
    title: 'Multi-aircraft validation',
    status: 'planned',
    summary: 'Planned.',
  },
  {
    id: 'system-integration',
    phaseId: 'system-integration',
    title: 'Complete system integration',
    status: 'planned',
    summary: 'Planned.',
  },
  {
    id: 'race-management',
    phaseId: 'system-integration',
    title: 'Race management and operator interface',
    status: 'planned',
    summary:
      'Planned. The operator application, starter unit and communication layer are future development and have not been developed or validated.',
  },
  {
    id: 'competition-validation',
    phaseId: 'competition-validation',
    title: 'Competition validation',
    status: 'planned',
    summary: 'Planned.',
  },
];
