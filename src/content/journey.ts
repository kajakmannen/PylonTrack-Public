export interface JourneyStageGroup {
  readonly heading: string;
  readonly items: readonly string[];
}

export interface JourneyStage {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly summary: string;
  readonly points?: readonly string[];
  readonly groups?: readonly JourneyStageGroup[];
  readonly status?: string;
  readonly note?: string;
}

/** Conceptual development stages. Historical dates are deliberately not stated. */
export const engineeringJourney: readonly JourneyStage[] = [
  {
    id: 'challenge',
    number: 1,
    title: 'Identifying the challenge',
    summary:
      'The project originated from a practical need within Swedish RC pylon racing. Traditional pylon racing requires several competition officials to judge each aircraft.',
    points: [
      'Manual judging creates organisational challenges.',
      'Recruiting enough officials can make national competitions difficult to arrange.',
      'Reducing this dependency could help sustain and grow the sport.',
    ],
  },
  {
    id: 'requirements',
    number: 2,
    title: 'Establishing system requirements',
    summary:
      'The project defined what an electronic judging and timing system would need to support.',
    points: [
      'High-speed racing aircraft.',
      'Multiple aircraft racing simultaneously, each identified independently.',
      'Pylon passage detection, turn and cut indications, and automatic lap timing.',
      'Race results and both training and competition use.',
      'Practical installation at existing model flying fields.',
    ],
    note: 'The system should ultimately be practical to transport, install and operate.',
  },
  {
    id: 'technologies',
    number: 3,
    title: 'Evaluating alternative technologies',
    summary:
      'Different technical approaches were considered before selecting the current technology. UWB-based radio detection was selected as the preferred development direction.',
    points: [
      'Installation complexity',
      'Calibration requirements',
      'Detection reliability',
      'Environmental sensitivity',
      'Hardware requirements',
      'Operational complexity',
      'Cost',
      'Scalability',
      'Simultaneous aircraft detection',
    ],
    note: 'The comparison was conceptual. It does not include numerical scores or physical tests of the alternatives.',
  },
  {
    id: 'receivers',
    number: 4,
    title: 'Receiver architecture iterations',
    summary:
      'The receiver architecture was not selected immediately. Different approaches to receiver placement and sensor geometry were evaluated and refined.',
    points: [
      'Receiver positioning.',
      'Judging-plane orientation.',
      'Detection geometry.',
      'Aircraft movement relative to the pylons.',
      'Installation practicality.',
      'Independent aircraft identification.',
    ],
    note: 'These iterations led to the current architecture, which uses two receivers per pylon.',
  },
  {
    id: 'uwb',
    number: 5,
    title: 'Selecting the UWB architecture',
    summary:
      'The proposed architecture uses a small UWB transmitter carried by each aircraft and two UWB receivers at each pylon, arranged symmetrically around the pylon.',
    points: [
      'Receiver alignment is perpendicular to the corresponding judging plane.',
      'Receiver positions remain fixed.',
      'Aircraft passages are detected electronically and communicated to the race-control and timing system.',
    ],
    note: 'When an aircraft crosses the ideal judging plane, its distances to the two receivers are equal. The receiver arrangement allows the system to examine differences in radio signal arrival times.',
  },
  {
    id: 'virtual-lab',
    number: 6,
    title: 'Virtual hardware laboratory',
    summary:
      'A virtual hardware laboratory was developed to investigate the theoretical feasibility of the proposed system before purchasing and integrating physical hardware. This is virtual testing and simulation only.',
    points: [
      'High-speed aircraft movement.',
      'Simulated radio signal arrival times and receiver timing behaviour.',
      'Aircraft altitude variation.',
      'Radio communication reliability scenarios.',
      'Timing and synchronisation challenges.',
      'Multiple-aircraft considerations.',
    ],
    note: 'No physical UWB development kits have been received, integrated or tested.',
  },
  {
    id: 'judging-simulations',
    number: 7,
    title: 'Detection principle and judging simulations',
    summary:
      'Extensive simulation work examined how electronic judging should behave under realistic and challenging racing trajectories. A valid passage is based on crossing the relevant judging plane rather than on keeping an arbitrary distance from the physical pylon.',
    points: [
      'Normal pylon passages and wide turns.',
      'Tight but valid turns and genuine cuts.',
      'Consecutive cuts and deep-recovery manoeuvres.',
      'Independent judging of multiple aircraft.',
    ],
    note: 'Successful trajectory simulations do not constitute physical hardware validation.',
  },
  {
    id: 'firmware',
    number: 8,
    title: 'Firmware development',
    summary:
      'Initial firmware development and software-based verification are underway. The firmware is intended to support the core functions of the physical system.',
    note: 'The firmware has not yet been validated on physical hardware.',
  },
  {
    id: 'simulator',
    number: 9,
    title: 'Interactive simulator',
    summary:
      'The public simulator is an important project milestone. It demonstrates single-aircraft training, three-aircraft racing, pylon judging, turn indications, cut penalties, disqualification, race timing and printable race results.',
    note: 'The public simulator is a software demonstration. It is separate from the future physical system.',
  },
  {
    id: 'physical-validation',
    number: 10,
    title: 'Preparing for physical validation',
    summary:
      'The next steps are hardware procurement, prototype assembly, firmware integration and bench testing. They will be followed by initial flight testing, multi-aircraft testing, complete system integration and competition validation.',
    note: 'The virtual engineering work is intended to reduce uncertainty and provide a stronger starting point for physical prototype development. It does not demonstrate physical-system performance or regulatory approval.',
  },
  {
    id: 'race-management',
    number: 11,
    title: 'Race Management and Operator Interface',
    status: 'Planned',
    summary:
      'An electronic judging system must be practical to operate during a real competition. PylonTrack will therefore require a dedicated race management interface that brings the electronic judging stations, starter controls, timing system and competition officials together.',
    groups: [
      {
        heading: 'Race management application',
        items: [
          'Operator GUI for competition officials.',
          'Pilot and aircraft registration.',
          'Heat configuration.',
          'Aircraft identification and assignment.',
          'Live race monitoring.',
          'Lap timing and race status.',
          'Automatic cut penalties and disqualification.',
          'Race results and rankings.',
        ],
      },
      {
        heading: 'Starter control unit',
        items: [
          'Dedicated practical interface for the starter.',
          'Initiation of the 60-second preparation period.',
          'Shortcut to ten seconds when all pilots are ready.',
          'Audible starting signals.',
          'Clear race status indication.',
        ],
      },
      {
        heading: 'System communication',
        items: [
          'Communication between independent pylon receiver stations.',
          'Communication with the race-control system.',
          'Communication with the physical turn and cut signal box.',
          'Integration of the start/finish station.',
          'Central collection of race events.',
        ],
      },
      {
        heading: 'Results and reporting',
        items: [
          'Printable individual pilot time slips.',
          'Lap times.',
          'Total race times.',
          'Cut penalties.',
          'Disqualification status.',
          'P1 reaction-time information where applicable.',
          'Race results storage.',
          'Data export.',
        ],
      },
    ],
    note: 'The public interactive simulator already demonstrates several of these functions conceptually. The operational race management GUI, physical starter unit, hardware communication and complete system integration remain future development activities and have not been developed or validated.',
  },
];
