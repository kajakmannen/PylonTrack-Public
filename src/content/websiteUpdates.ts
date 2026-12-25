import type { AppPath, ProjectPhoto } from '../types/content';
import { benchTestRigPhotos, benchTestRigUpdateId } from './benchTestRig';
import { physicalUwbMilestone } from './physicalUwb';

type UpdateLink = { path: AppPath; label: string; section?: string };

export interface WebsiteUpdate {
  id: string;
  version?: string;
  headline: string;
  description: string;
  details?: {
    introduction: string;
    highlightsTitle?: string;
    highlights?: readonly string[];
    figures?: readonly { value: string; label: string }[];
    closingTitle?: string;
    closing: readonly string[];
    validationStatus?: string;
    showLogo?: boolean;
  };
  // Use an ISO timestamp with an offset for releases, an ISO date for historical entries
  // with an unknown time, or null until publication.
  publishedAt: string | null;
  milestoneDate?: string;
  photos?: readonly ProjectPhoto[];
  link?: UpdateLink;
  relatedLinks?: readonly UpdateLink[];
}

export const websiteUpdates: readonly WebsiteUpdate[] = [
  {
    id: physicalUwbMilestone.updateId,
    version: '1.3.1',
    headline: 'A Christmas Milestone – First Verified Physical UWB Communication',
    milestoneDate: physicalUwbMilestone.completedOn,
    description:
      'After software development, simulation, firmware engineering and mechanical preparation, PylonTrack demonstrated its first physical ultra-wideband (UWB) communication using custom-developed firmware.',
    details: {
      introduction:
        'On 24 December 2026, the aircraft transmitter sent one UWB packet. Both independent receivers captured identical data and recorded native hardware reception timestamps. An incomplete configuration record prevented full verification of that recording. PylonTrack corrected the configuration record for a repeat test in a controlled indoor setting on 25 December, producing the first complete, verified recording from all three units.',
      highlightsTitle: 'What the Christmas Day test verified',
      highlights: [
        'The aircraft transmitter sent one UWB packet. Receiver A and Receiver B received identical 24-byte data.',
        'The transmitter and both receivers recorded native 40-bit hardware timestamps on three independent clocks.',
        'The recording contained 13 data frames with no malformed, quarantined, corrupt or duplicate frames and no recorded losses.',
        'The recording captured the controlled end of the transmission sequence.',
      ],
      closingTitle: 'From virtual engineering to physical validation',
      closing: [
        'The single-packet bench test verified the communication chain from the aircraft transmitter to both receivers. The next steps are repeated packet transmission, receiver clock compensation, timing analysis and controlled measurements using the assembled mechanical test rig.',
        'Long-duration reliability, multi-aircraft communication, clock synchronisation and compensation accuracy, physical time difference of arrival (TDoA), judging-plane detection, positioning accuracy and operational detection latency still require validation. Outdoor and airborne performance, RF emissions compliance, independent verification of RF shutdown safety and competition readiness also remain open.',
      ],
    },
    publishedAt: '2026-12-25T16:59:41Z',
    link: {
      path: '/methodology',
      label: 'Explore our development and verification methodology',
    },
    relatedLinks: [
      {
        path: '/development',
        section: 'current-stage',
        label: 'See the current Engineering Journey stage',
      },
    ],
  },
  {
    id: 'development-methodology',
    version: '1.3.0',
    headline: 'Human-Led, AI-Assisted Engineering',
    description:
      'PylonTrack introduces a dedicated Development Methodology section, providing insight into the engineering process behind the project.',
    details: {
      introduction:
        'The new section describes how human domain expertise, technical leadership and engineering decisions are combined with AI-assisted analysis, implementation and verification.',
      closing: [
        'It explains the complementary roles of AI Engineering Assistants and AI Development Agents, together with the structured work packages, automated testing and human acceptance decisions that guide development.',
        'The page also presents approved results from the completed Engineering Effort & AI Energy Audit, including engineering output, multimodal communication, recorded AI inference activity and conditional electricity scenarios.',
        'Interactive charts, an electricity calculator and detailed methodology descriptions provide transparency into the available data, assumptions and limitations.',
        'The objective is to share an authentic engineering journey, including its achievements, challenges, corrections and lessons learned.',
        'Human expertise defines the direction. AI assists the engineering. Verification and human acceptance determine what can be trusted.',
      ],
    },
    publishedAt: '2026-12-06T22:33:22Z',
    link: { path: '/methodology', label: 'Explore the Development Methodology' },
  },
  {
    id: benchTestRigUpdateId,
    version: '1.2.5',
    headline: 'From Simulation to Physical Hardware',
    description:
      'PylonTrack has manufactured and assembled its first physical bench test rig. The project owner checked the assembled rig and confirmed its mechanical rigidity.',
    details: {
      introduction:
        'The rig provides a platform for controlled ultra-wideband (UWB) hardware measurements. The next milestone is to bring the UWB electronics into operation and begin the first physical bench tests.',
      closing: [],
    },
    publishedAt: '2026-12-05T20:25:19Z',
    photos: benchTestRigPhotos,
    link: {
      path: '/development',
      section: 'engineering-journey',
      label: 'Explore the Engineering Journey',
    },
  },
  {
    id: 'simulator-lap-timing',
    version: '1.2.4',
    headline: 'Improved Race Timing and Result Slips',
    description:
      'The PylonTrack race simulator has received a comprehensive timing and competition functionality update, bringing the simulation closer to real RC pylon racing operations.',
    details: {
      introduction:
        'Individual lap times now clearly identify cuts and the affected pylons, while best clean laps are highlighted separately. Pylon 1 entry, exit and reaction-time measurements provide additional insight into aircraft performance around the judging plane.',
      highlightsTitle: 'Development highlights',
      highlights: [
        'Detailed lap timing and pylon-specific cut identification.',
        'Pylon 1 reaction-time measurements.',
        'Compact thermal flight logs.',
        'Round, Heat and Lane identification.',
        'Individual staggered aircraft starts.',
        'Independent aircraft race timing.',
        'Red, Yellow and Blue lane colours.',
        'Extended CSV results export.',
      ],
      closing: [
        'Individual race results can now be printed as compact 80 mm thermal flight logs featuring the official PylonTrack logo, complete lap histories, reaction times, cut information and final race results.',
        'Full heat mode now uses individual aircraft starts separated by one second, with dedicated audible start signals and independent race timing. Aircraft identification follows the standard Red, Yellow and Blue lane colours.',
      ],
    },
    publishedAt: '2026-12-05T18:22:48Z',
    link: { path: '/simulator', label: 'Open the race simulator' },
  },
  {
    id: 'visitor-statistics',
    version: '1.2.3',
    headline: 'Website Visitor Statistics Introduced',
    description:
      'The PylonTrack footer will show estimated unique visitors and, when available, countries reached for each published reporting period. The figures are reviewed and updated periodically.',
    details: {
      introduction:
        'Opt-in Umami Cloud analytics help the project understand interest in the simulator, Accuracy Explorer and other public sections.',
      closing: [
        'The live website collects usage statistics only after you opt in. The footer explains how visits are counted and lets you withdraw consent at any time.',
      ],
    },
    publishedAt: '2026-12-05T08:19:29Z',
  },
  {
    id: 'engineering-journey',
    version: '1.2.2',
    headline: 'Engineering Journey Updated',
    description:
      "The PylonTrack Engineering Journey has been expanded to provide a more comprehensive overview of the project's development, from the original concept to future competition validation.",
    details: {
      introduction:
        "A new aviation-inspired progress indicator features an F3D racing aircraft marking the project's current engineering stage.",
      closing: [
        'The updated journey presents completed achievements, ongoing engineering activities and planned development stages, including firmware development, virtual hardware verification, mechanical preparation, Accuracy Explorer and the official PT Orbital identity.',
        'Real-world UWB measurement performance remains to be validated.',
      ],
    },
    publishedAt: '2026-12-05T07:13:38Z',
    link: {
      path: '/development',
      section: 'engineering-journey',
      label: 'Open the Engineering Journey',
    },
  },
  {
    id: 'software-development-milestone',
    version: '1.2.1',
    headline: 'PylonTrack Reaches Major Software Development Milestone',
    description:
      'PylonTrack has reached a significant software development milestone, with more than 56,000 lines of source code across its software, firmware, simulation, verification and mechanical design environments.',
    details: {
      introduction:
        'Approximately 31% of the current codebase is dedicated to automated testing, reflecting the project’s emphasis on systematic engineering and verification.',
      highlightsTitle: 'Project-authored code snapshot · 4 December 2026',
      figures: [
        { value: '56,000+', label: 'Lines of source code' },
        { value: '31%', label: 'Code dedicated to automated testing' },
      ],
      closing: [
        'Development is now increasingly focused on preparing for physical hardware integration, laboratory measurements and subsequent flight testing.',
        'While substantial progress has been made in the virtual development environment, real-world UWB measurement performance remains to be validated.',
      ],
    },
    publishedAt: '2026-12-04T21:28:42Z',
  },
  {
    id: 'pt-orbital',
    version: '1.2.0',
    headline: 'Introducing the Official PylonTrack Visual Identity',
    description:
      'PylonTrack has reached another milestone with the introduction of its official visual identity – PT Orbital.',
    details: {
      introduction:
        'The new identity reflects the project’s combination of high-speed pylon racing, precision measurement and modern engineering.',
      highlightsTitle: 'Branding highlights',
      highlights: [
        'Official PylonTrack logo and visual identity.',
        'Consistent branding across the public website.',
        'Dedicated logo variants for digital and future physical applications.',
      ],
      closing: [
        'The visual identity establishes a consistent foundation for future PylonTrack software, documentation and physical equipment.',
        'Engineering development and preparations for physical hardware testing continue.',
      ],
      showLogo: true,
    },
    publishedAt: '2026-12-04T20:51:35Z',
  },
  {
    id: 'first-embedded-firmware',
    version: '1.1.1',
    headline: 'First Embedded Firmware Successfully Built',
    description:
      'PylonTrack has reached a major development milestone with the successful build and software verification of its first complete embedded firmware for the selected DWM3001CDK UWB hardware.',
    details: {
      introduction:
        'The firmware uses a lightweight architecture specifically designed for PylonTrack, without unnecessary protocol stacks or operating system dependencies.',
      highlightsTitle: 'Development highlights',
      highlights: [
        'Complete embedded firmware successfully compiled and linked.',
        'Reproducible firmware builds verified.',
        'Only 14.75% of available flash memory and 8.84% of RAM reserved.',
        'All 4,928 host firmware regression checks passed across four verification profiles.',
        'All 80 Hardware Lab tests passed.',
        '38 guided test definitions and six combined test sequences validated.',
      ],
      closing: [
        'The next development phase will focus on UWB packet transmission, reception and precision hardware timestamp acquisition, preparing the system for its first physical bench tests.',
      ],
      validationStatus: 'Physical hardware validation remains pending.',
    },
    publishedAt: '2026-12-03T16:51:21Z',
  },
  {
    id: 'accuracy-explorer',
    version: '1.1.0',
    headline: 'Accuracy Explorer now available',
    description:
      'Explore how flight geometry and assumed measurement uncertainty influence theoretical detection accuracy.',
    publishedAt: '2026-12-02T20:59:58Z',
    link: { path: '/accuracy-explorer', label: 'Open the Accuracy Explorer' },
  },
  {
    id: 'website-launch',
    version: '1.0.0',
    headline: 'PylonTrack website officially launched',
    description:
      'Launch of the public PylonTrack website, interactive race simulator, project information and development roadmap.',
    publishedAt: '2026-12-01T12:02:04Z',
  },
];

export function websiteUpdatesForView(includeDrafts: boolean): readonly WebsiteUpdate[] {
  return includeDrafts
    ? websiteUpdates
    : websiteUpdates.filter((update) => update.publishedAt !== null);
}

const timeZone = 'Europe/Stockholm';
const localDay = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' });
const displayDate = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const displayTimestamp = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'short',
});

export function formatPublicationDate(value: string): string {
  return (value.includes('T') ? displayTimestamp : displayDate).format(new Date(value));
}

export function latestFirst(updates: readonly WebsiteUpdate[]): WebsiteUpdate[] {
  return [...updates].sort(({ publishedAt: first }, { publishedAt: second }) => {
    if (first === null) return second === null ? 0 : -1;
    if (second === null) return 1;
    const firstHasTime = first.includes('T');
    const secondHasTime = second.includes('T');
    if (firstHasTime && secondHasTime) return Date.parse(second) - Date.parse(first);
    const firstDay = firstHasTime ? localDay.format(new Date(first)) : first;
    const secondDay = secondHasTime ? localDay.format(new Date(second)) : second;
    return secondDay.localeCompare(firstDay) || Number(secondHasTime) - Number(firstHasTime);
  });
}
