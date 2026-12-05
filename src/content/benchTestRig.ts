import type { ProjectPhoto } from '../types/content';

const overview = new URL('../assets/bench-test-rig/bench-rig-overview.webp', import.meta.url).href;
const overview640 = new URL('../assets/bench-test-rig/bench-rig-overview-640.webp', import.meta.url)
  .href;
const overview1200 = new URL(
  '../assets/bench-test-rig/bench-rig-overview-1200.webp',
  import.meta.url,
).href;
const receiver = new URL('../assets/bench-test-rig/receiver-mount.webp', import.meta.url).href;
const receiver480 = new URL('../assets/bench-test-rig/receiver-mount-480.webp', import.meta.url)
  .href;
const receiver960 = new URL('../assets/bench-test-rig/receiver-mount-960.webp', import.meta.url)
  .href;
const reference = new URL(
  '../assets/bench-test-rig/reference-transmitter-mount.webp',
  import.meta.url,
).href;
const reference480 = new URL(
  '../assets/bench-test-rig/reference-transmitter-mount-480.webp',
  import.meta.url,
).href;
const reference960 = new URL(
  '../assets/bench-test-rig/reference-transmitter-mount-960.webp',
  import.meta.url,
).href;
const support = new URL('../assets/bench-test-rig/pt-orbital-support-foot.webp', import.meta.url)
  .href;
const support480 = new URL(
  '../assets/bench-test-rig/pt-orbital-support-foot-480.webp',
  import.meta.url,
).href;
const support960 = new URL(
  '../assets/bench-test-rig/pt-orbital-support-foot-960.webp',
  import.meta.url,
).href;

export const benchTestRigUpdateId = 'first-physical-bench-test-rig';
export const benchTestRigAssembledOn = '2026-12-05';

const dimensions = { width: 2048, height: 1536 };

export const benchTestRigOverview: ProjectPhoto = {
  src: overview,
  previews: [
    { src: overview640, width: 640 },
    { src: overview1200, width: 1200 },
  ],
  ...dimensions,
  alt: 'Full aluminium rail on two orange support feet, with mounting brackets visible along the rail',
  caption:
    'The assembled bench-test rig, showing the full rail, both support feet and the mounting brackets.',
};

export const benchTestRigPhotos: readonly ProjectPhoto[] = [
  benchTestRigOverview,
  {
    src: receiver,
    previews: [
      { src: receiver480, width: 480 },
      { src: receiver960, width: 960 },
    ],
    ...dimensions,
    alt: 'Orange receiver bracket bolted to the slotted rail beside a PT Orbital support foot',
    caption: 'The Receiver B bracket at one end of the rail.',
  },
  {
    src: reference,
    previews: [
      { src: reference480, width: 480 },
      { src: reference960, width: 960 },
    ],
    ...dimensions,
    alt: 'Orange reference transmitter bracket fastened partway along the aluminium rail',
    caption: 'The reference transmitter bracket partway along the rail.',
  },
  {
    src: support,
    previews: [
      { src: support480, width: 480 },
      { src: support960, width: 960 },
    ],
    ...dimensions,
    alt: 'Close view of the orange support foot with a PT Orbital cutout beneath the rail',
    caption: 'A rail support foot with the PT Orbital mark cut into its face.',
  },
];
