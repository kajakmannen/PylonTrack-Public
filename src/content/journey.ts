import type { AppPath, ProjectPhoto } from '../types/content';
import {
  benchTestRigAssembledOn,
  benchTestRigOverview,
  benchTestRigUpdateId,
} from './benchTestRig';
import { physicalUwbMilestone } from './physicalUwb';

export interface JourneyStage {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly status: 'Established' | 'Completed' | 'In progress' | 'Awaiting hardware' | 'Planned';
  readonly summary: string;
  readonly points?: readonly string[];
  readonly achievement?: {
    readonly title: string;
    readonly summary: string;
    readonly completedOn: string;
    readonly photo?: ProjectPhoto;
    readonly updateId: string;
  };
}

const stages = [
  {
    id: 'system-concept',
    title: 'System Concept & Architecture',
    status: 'Established',
    summary:
      'PylonTrack began with the staffing challenge of manually judging RC pylon races. The concept defines electronic turn and cut signals, independent aircraft identification and race timing for F3D and F3E courses.',
    points: [
      'The selected concept uses aircraft-mounted UWB transmitters and pairs of receivers at each pylon.',
      'The requirements cover judging planes, start and finish detection, multiple aircraft and practical field installation.',
    ],
  },
  {
    id: 'modelling-feasibility',
    title: 'Mathematical Modelling & Feasibility',
    status: 'Established',
    summary:
      'Trajectory models and judging-plane crossing simulations investigate when a passage should count, including wide turns, cuts and recoveries. Theoretical time difference of arrival (TDoA) studies explore the effects of receiver geometry, flight speed and direction, and measurement uncertainty.',
    points: ['The feasibility results come from mathematical models and simulated trajectories.'],
  },
  {
    id: 'virtual-verification',
    title: 'Software Development & Virtual Verification',
    status: 'In progress',
    summary:
      'The portable firmware core, virtual hardware models and guided verification tools support investigation of measurement timing, integration and fault scenarios before physical hardware tests.',
  },
  {
    id: 'embedded-firmware',
    title: 'Embedded Firmware Development',
    status: 'In progress',
    summary:
      'The first embedded PylonTrack firmware successfully compiled and linked for the selected UWB development kit. Software verification and reproducible builds supported the move to physical hardware.',
    points: [
      'The initial single-packet bench test demonstrated radio communication and native hardware timestamp capture.',
    ],
  },
  {
    id: 'hardware-mechanical-preparation',
    title: 'Hardware & Mechanical Preparation',
    status: 'Established',
    summary:
      'The initial UWB development hardware is available, and the mechanical bench-test rig has been assembled with adjustable receiver brackets, board mounts and supports. Initial indoor testing demonstrated physical UWB communication.',
    points: [
      'Further hardware procurement, mechanical development and regulatory work remain part of the project.',
    ],
    achievement: {
      title: 'First Physical Bench Test Rig Assembled',
      summary:
        'The owner checked the assembled mechanical rig and confirmed its rigidity. The next step is to bring the UWB electronics into operation and begin controlled bench measurements.',
      completedOn: benchTestRigAssembledOn,
      photo: benchTestRigOverview,
      updateId: benchTestRigUpdateId,
    },
  },
  {
    id: 'bench-testing',
    title: 'Hardware Integration & Bench Testing',
    status: 'In progress',
    summary: physicalUwbMilestone.status,
    points: [
      'Repeat packet transmission, develop receiver clock compensation and analyse timing with controlled measurements on the bench rig.',
      'Demonstrate an initial judging-plane crossing and characterise measurement uncertainty and detection latency.',
    ],
  },
  {
    id: 'outdoor-airborne-testing',
    title: 'Outdoor & Initial Airborne Testing',
    status: 'Planned',
    summary:
      'Use static and dynamic ground tests to investigate distance, antenna orientation, environment and detection reliability. Then use an aircraft-mounted transmitter in controlled flights to study altitude, direction and physical crossings.',
  },
  {
    id: 'high-speed-multi-aircraft',
    title: 'High-Speed & Multi-Aircraft Validation',
    status: 'Planned',
    summary:
      'Measure crossing accuracy, latency and reliability at representative F3D and F3E flight speeds and compare the results with theoretical estimates. Verify independent aircraft identification and timing during simultaneous or closely spaced passages.',
  },
  {
    id: 'operator-equipment',
    title: 'Operator Equipment & Race Management',
    status: 'Planned',
    summary:
      'Develop receiver stations, enclosures, physical TURN and CUT signals, starter controls and the power and communication infrastructure.',
    points: [
      'Plan pilot and aircraft registration, heat configuration, live judging, timing and penalty handling.',
      'Provide race results, individual time slips, storage and export for officials.',
    ],
  },
  {
    id: 'system-integration',
    title: 'Complete System Integration',
    status: 'Planned',
    summary:
      'Connect P1, P2, P3 and start and finish detection. Integrate firmware, stations, mechanical equipment, communication and operator tools for end-to-end reliability testing and competition preparation.',
  },
  {
    id: 'competition-validation',
    title: 'Competition Validation',
    status: 'Planned',
    summary:
      'Run representative competition trials, compare with conventional judging where appropriate and assess operational performance and practical suitability.',
  },
] as const satisfies readonly Omit<JourneyStage, 'number'>[];

export type JourneyStageId = (typeof stages)[number]['id'];

export const currentStageId: JourneyStageId = 'bench-testing';

export const engineeringJourney: readonly JourneyStage[] = stages.map((stage, index) => ({
  ...stage,
  number: index + 1,
}));

interface JourneyAchievement {
  readonly title: string;
  readonly status: string;
  readonly summary: string;
  readonly completedOn?: string;
  readonly updateId?: string;
  readonly points?: readonly string[];
  readonly link?: { readonly path: AppPath; readonly label: string; readonly section?: string };
}

export const journeyAchievements: readonly JourneyAchievement[] = [
  {
    title: 'First Verified Physical UWB Communication',
    status: 'Completed',
    completedOn: physicalUwbMilestone.completedOn,
    updateId: physicalUwbMilestone.updateId,
    summary:
      'PylonTrack sent its first physical UWB packet on 24 December using custom-developed firmware. On 25 December, a controlled indoor test verified a complete recording from the aircraft transmitter and both independent receivers. Both receivers captured identical data and all three units recorded native hardware timestamps.',
    link: {
      path: '/',
      section: `website-update-${physicalUwbMilestone.updateId}`,
      label: 'Read the Christmas milestone announcement',
    },
  },
  {
    title: 'Public Race Simulator',
    status: 'Completed',
    summary:
      'Single-aircraft training and three-aircraft heats demonstrate flight trajectories, judging-plane crossings, turn and cut indications, race timing, penalties, disqualification and printable time slips in software.',
    link: { path: '/simulator', label: 'Open the race simulator' },
  },
  {
    title: 'Portable Firmware Core',
    status: 'In progress',
    summary:
      'Portable components support software verification of measurement and timestamp processing, timing behaviour and fault handling while the overall firmware continues to develop.',
  },
  {
    title: 'Virtual Hardware Lab',
    status: 'Established · virtual verification',
    summary:
      'Simulated transmitters and receivers support timing studies, controlled fault scenarios, automated checks and virtual integration. Software diagnostics help investigate outcomes.',
  },
  {
    title: 'Guided Hardware Test Environment',
    status: 'Software implementation completed',
    summary:
      'Structured, repeatable test procedures and combined test sequences are ready in software to guide future laboratory and outdoor measurements. Physical execution remains pending.',
  },
  {
    title: 'PylonTrack Accuracy Explorer',
    status: 'Completed · theoretical estimates',
    summary:
      'The standalone Windows explorer was followed by the public website tool. Vary altitude, lateral displacement, speed, flight direction, climb or dive angle, receiver geometry and assumed measurement uncertainty.',
    points: [
      'Spatial uncertainty estimates the uncertainty in crossing position. TDoA sensitivity describes how strongly arrival-time difference changes with position.',
      'Speed across the judging plane and spatial uncertainty determine the estimated crossing-time uncertainty.',
    ],
    link: { path: '/accuracy-explorer', label: 'Open the Accuracy Explorer' },
  },
  {
    title: 'Public Website & Project Communication',
    status: 'Established',
    summary:
      'The public website brings the project introduction, interactive tools, Engineering Journey and roadmap together with the news archive, project videos and fundraising information.',
  },
  {
    title: 'Official PT Orbital Visual Identity',
    status: 'Established',
    summary:
      'PylonTrack Branding v1.0 established the PT Orbital mark, approved digital variants and branding guidelines. The website uses the approved identity, which can also guide future software, documentation and equipment.',
  },
];

export const developmentSnapshot = [
  {
    value: '56,000+',
    label: 'Lines of source code',
    description: 'Across software, firmware, simulation, verification and mechanical design.',
  },
  {
    value: '≈31%',
    label: 'Code dedicated to automated testing',
    description: 'Part of the project-authored codebase at the snapshot date.',
  },
] as const;
