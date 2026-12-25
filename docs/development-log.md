# Development log

## WP0 — Architecture approval and repository assessment

- Architecture, information architecture, design direction, simulator architecture, content boundary, and acceptance criteria approved by the owner.
- Repository baseline: no LICENSE or README existed before WP1. Licence status: none granted.
- Dependency resolution: TypeScript is pinned to 6.0.x because `typescript-eslint` 8.x does not yet support TypeScript 7.

## WP1 — Application foundation and design system

- Created the React 19, TypeScript strict, Vite 8, and Tailwind CSS 4 application.
- Configured ESLint (type-aware), Prettier, GitHub Pages base path, and hash routing.
- Implemented design tokens, reusable components, layouts, seven routes, and structured content configuration.
- Added unit and component tests (Vitest), browser smoke tests (Playwright), and documentation.
- Fixed during verification:
  - Typecheck: removed an unused import; corrected `tsconfig.node.json` to include the Playwright config and e2e files.
  - Lint: resolved void-expression and unnecessary-cast issues; fixed an `await` on a non-promise in tests.
  - Build and deploy: the Vite base path was not applied during `vite preview`, so the preview server did not serve assets under `/PylonTrack-Public/`. The config now uses the Pages base for preview as well as build (`isPreview`).

## WP1 closure

- Node.js: 26.13.1 is the current LTS line. Pinned in `.nvmrc`. Installed version unchanged.
- Launcher: `scripts/dev.ps1` runs npm scripts with a portable Node.js, setting PATH for the process only.
- Home page principles: index-based mapping replaced with structured `Principle` data (`id`, `title`, `icon`, `body`). Icons come from a typed lookup.
- GitHub Actions: all third-party actions pinned to full SHAs. Node version read from `.nvmrc`.
- GitHub Pages: deploy runs only on manual `workflow_dispatch` with `publish` set to true, on `main`. Pushes no longer deploy.
- `.gitignore`: expanded to cover secrets, environment files, editor settings, and build outputs.
- Requirements: `docs/requirements.md` added as the public-safe requirements record. The original master prompt is still pending from the owner.
- ADR 0004 records the Node pin, launcher, and publish gate.
- ADR 0004 records the Node pin, launcher, and publish gate.
- Mobile alignment: the "All development updates" link now aligns with the section heading on mobile. Desktop unchanged.
- `package.json` engines: `>=26.13.1 <27`.

## WP3 — Live simulator (conceptual demonstration)

- Framework-independent simulation in `src/simulator/`: course geometry, race timing, scenarios, and formatting. React views are in `src/components/simulator/`.
- Corrected the flight model: counterclockwise, left turns only, pylon sequence P1 → P2 → P3 → P1. Pylon 1 on the right means the aircraft approaches along the lower leg and returns along the upper leg.
- Course dimensions: 180 m (P1–P2), 180 m (P1–P3), 40 m (P2–P3), with the 178.885 m perpendicular derived. The owner confirmed these against FAI Sporting Code Volume F3 (2026), section 5.2.16, page 12. Nominal lap distance is 400 m, and nominal 10-lap race distance is 4000 m. The simulator is not claimed to be FAI compliant.
- Judging semantics: each aircraft has its own expected-pylon state, and the sequence is P1 → P2 → P3 → P1. A valid passage is a crossing of the expected pylon's judging plane. A cut is registered when no such crossing occurs before the simulated passage-completion boundary. The next expected pylon becomes eligible immediately after a valid passage, so a legitimate late crossing or deep recovery is not discarded. Distance to the pylon and turn radius do not decide the outcome. The judging planes and pylon positions are unchanged.
- Deep recovery demonstration: a predefined Training Mode scenario ("Deep recovery at P2") applies a corner-centre shift of (0, −25) m at P2 on lap 1. It keeps tangent continuity and left-hand turns, and both P2 and P3 are judged valid.
- Passage-completion boundaries and association rely on known simulated trajectory geometry. They are simulator-specific and are not the detection architecture of the physical UWB-based PylonTrack system. General apex-based cut detection and real-time judging without known geometry are deferred to private engineering development. The known limitation is that an early inbound crossing of a later pylon after a valid previous passage is accepted. This is by design within the supported demonstration trajectories.
- This simulator does not constitute physical hardware validation.
- Scripted cuts are early turns whose centre lies inside the course, so the aircraft never reaches the far side of that pylon's plane during the passage. The 10 m distance rule has been removed. Its tests were replaced with judging-semantics tests.
- Start-finish line is a configurable demonstration assumption, about 30 m from the P2/P3 base. Its exact official placement is not verified.
- Rounding radius is 20 m by default and configurable per aircraft. It is an initial simulation assumption, not an official requirement. Lap timing uses the actual trajectory length, so changing the animation speed does not change recorded times.
- Aircraft icons rotate to match their direction of travel. Equal axis scaling.
- Per-aircraft pilot signal box: a large round TURN lamp above a horizontal CUT bar. The round lamp lights past the Pylon 1 judging plane. The CUT bar latches on the first cut. After the second cut the round lamp blinks until reset, and under reduced motion it stays solid with DOUBLE CUT text. There is no separate DOUBLE CUT lamp. These are simulated indications and are separate from penalty logic.
- Optional audio feedback via the Web Audio API, with no external files. Training mode has sound on by default, and heat mode has it off by default. In Training Mode, a continuous turn tone runs while the aircraft is on the far side of its expected judging plane, matching the TURN lamp, and stops on return to the near side. Cuts and double cuts give distinct warnings. Countdown beeps sound in the final 10 seconds, with start and finish signals. Audio is driven by simulation state and deduplicated, so re-renders cannot repeat or overlap sounds.
- Deterministic demonstration scenarios: clean, single cut, double cut, and mixed (heat). Scripted cuts are flown as early turns whose centre lies inside the course, so they are visible on the course and are measured by the same judging-plane logic.

### WP5C owner acceptance

- Compact simulator race-control dashboard: owner accepted the current layout with a 705 px sidebar and 508 px course at 1920 × 1080, and a 197 px unused area below the course. Owner decision: "lets keep it like this for now". Formal acceptance is 9/9.
- Audio acceptance: owner completed the manual checklist and passed all 11 criteria: preparation-start beep, natural and shortcut spoken countdown, race-start signal, continuous turn tone at P1, P2 and P3, correct turn-tone termination, distinguishable cut and double-cut sounds, mute and reset behaviour, and Full Heat Mode audio. Owner comment: "sounds good".
- Integrated aircraft cards (TURN lamp, CUT bar and live figures in one card per aircraft) replace the separate signal-box and live-timing cards. The layout is a presentation change only and does not alter the signal-box logic.

- Results view with per-aircraft results, printable time slips, printable heat results, and CSV export with raw timing and a simulation disclaimer. Demonstration-only penalty logic (one average lap per single cut, disqualification on a double cut) is shown for illustration. It is not official FAI penalty logic, and no official adjusted times are published.
- Live timing table with integer millisecond timing and automatic updates.
- Tests: unit tests for geometry, turn radius, trajectory length, judging-plane crossings, signal lamps, scenarios, results, CSV, and audio events (passages, cuts, countdown, start/finish, duplicate prevention). Playwright tests for scenario races, the blinking double-cut lamp, print sheet, and CSV download on desktop and mobile.
- Not implemented: official penalty rules and adjusted times (pending verification of FAI rules).
- WP3 accepted by the owner. Playback-speed independence is covered by a regression that compares results across several frame intervals with the reference. The UI has no speed control, so the frame-step interval stands in for playback speed.

## WP2 — Public website content

- Rewrote the placeholder pages: Home, How it works (`#/technology`), Community, Videos (`#/media`), About and Development. Added the Support page (`#/support`) with the SEK 30,000 campaign objective on ViBackar. No progress figures are shown.
- External links are configured centrally in `src/content/links.ts`. Approved URLs: Swedish SPI Facebook group, YouTube playlist, ViBackar campaign page, and the SMFF and FAI CIAM references. Contact remains pending because no contact details have been supplied. Unconfigured links are not clickable.
- Removed the placeholder `src/content/media.ts`. Added per-route page titles and meta descriptions, and Open Graph and Twitter metadata in `index.html`.
- Verification: type check, ESLint, Prettier, 70 unit tests, production build and 14 Playwright tests all pass. Screenshots are in `files/diag/wp2/`, outside the repository.
- Limitations: the FAI CIAM PDF returned HTTP 403 to automated fetching, so it is listed as an unverified reference. No uses of funds for the campaign are stated.
- WP2 accepted by the owner (all nine acceptance criteria).

## WP4 and WP5 — Development dashboard, background graphics and playlist

- WP4: the Development page is a milestone dashboard driven by structured data in `src/content/milestones.ts`. Statuses follow the owner's baseline. Milestones are not dated and no percentages are shown. The page states that the physical system has not been tested on the bench or flown and that no regulatory approval is claimed. The Home page shows the four featured milestones.
- WP5: the original aircraft background was superseded in WP5B by the racing hero (see below).
- WP5: the Videos page uses a click-to-load embed of the PylonTrack playlist (`youtube-nocookie.com`), with a direct playlist link as fallback. No API key is required and nothing loads from YouTube until the visitor clicks.
- The EXPERIMENTAL pill no longer stretches (`self-start` in `StatusBadge`). The Contact link is hidden while no contact details are configured.
- GoFundMe check: no GoFundMe reference exists in the committed history or working tree. Nothing was replaced.
- Work-package numbering now follows the owner's plan: WP4 dashboard, WP5 graphics and media, WP6 final verification, WP7 publication.
- Open publication blocker: the historical nested-repository entry (see WP0/WP1 notes) requires history rewriting and remains separate. Not addressed here.

## WP5B — Racing identity, Engineering Journey and video gallery

- Visual identity: navy and racing-red tokens were added to the Tailwind theme. The wordmark, navbar active state, footer and a `racing` button variant use them. Cyan is kept for technical content. Shared base styles used by the simulator were not changed.
- Home: a racing hero, followed by eight sections. The WP5B hero artwork was later replaced in WP6A by a shared full-page background (see WP6A below).
- Development: an Engineering Journey of ten stages (`src/content/journey.ts`) sits between the status section and the WP4 dashboard. The WP4 milestone data and statuses are unchanged. The journey contains no dates, scores, physical-validation or regulatory claims.
- How it works: adds an architecture flow diagram, conceptual bullets, and development-status cards. It states that detection methods are not described in full.
- Videos: a click-to-load gallery of the two owner-supplied simulator videos (`src/content/videos.ts`, `youtube-nocookie.com`), each with a "Watch on YouTube" fallback. The complete playlist embed and direct link are kept. Titles and descriptions are the owner's text.
- Support: the campaign panel has a racing-red accent. The copy and links are unchanged.
- Verification: `npm run check` (typecheck, ESLint, Prettier, 73 Vitest tests, build) and Playwright (18 desktop and mobile tests) pass. Screenshots are in `files/diag/wp5b/`, outside the repository. The simulator body is pixel-identical on desktop. Only the shared navbar and footer differ.
- Limitations: YouTube playback has not been verified in the sandbox. The mobile hero art reads small. The FAI CIAM PDF returns HTTP 403 to automated fetching.

## WP5C — Simulator audio, race-control layout and Training turn tone

- Audio: a preparation-start cue, a softer countdown tone and a spoken 10-to-0 countdown were added. Speech is cancelled on reset and falls back to tones where no voice is available. Race timing does not depend on speech.
- Training Mode turn tone: a continuous tone plays for the whole far-side period at P1, P2 and P3. It starts on the near-to-far crossing, stops on the far-to-near crossing, and follows simulated time. Mute, reset, mode change and unmount stop it. The TURN lamp and judging logic are unchanged. The short Training passage beep is removed. Full Heat keeps its passage cue.
- Layout: the race configuration sits in a compact toolbar above the course. Sound controls are compact, with audio settings collapsed by default. Course and clock/signal/aircraft panels share a two-column layout on wide screens. Detailed results sit below.
- Stage 5 receiver geometry is a three-panel SVG. Stage 11 "Race Management and Operator Interface" is added as Planned.
- Verification: typecheck, ESLint, Prettier, Vitest (89 tests, including turn-interval and turn-tone tests), production build and Playwright desktop and mobile (18 tests) pass.
- Owner audio acceptance: the owner completed the manual audio checklist and all 11 criteria passed (preparation-start beep; natural and shortcut spoken countdowns; race-start signal; continuous turn tone at P1, P2 and P3; correct turn-tone termination; distinguishable cut and double-cut sounds; mute and reset behaviour; Full Heat audio). Owner comment: "sounds good". The audio functionality is accepted as built and is not changed by the layout refinement below.

### WP5C layout refinement — integrated aircraft cards

- The separate per-aircraft signal boxes and live-status cards are replaced by one integrated card per aircraft (`src/components/simulator/AircraftCard.tsx`). Each card has the aircraft identity, colour and status in its header. On the left are the unchanged round TURN lamp and horizontal CUT bar. On the right are completed laps, cuts, current lap, last lap, best lap and penalty. The TURN and CUT text, and any DOUBLE CUT disqualification notice, sit beneath. The lamp logic, CUT logic and the `"<label> signal lights"` region are unchanged.
- The sidebar is widened from 22rem to 24rem so the horizontal cards fit. Course geometry and aspect ratio are unchanged. The detailed timing and lap history follows directly below the dashboard. The table is unchanged.
- Measured at 1920×1080 (Full Heat): right-hand dashboard 705 px tall against a 508 px course, so about 197 px of unused space below the course (previously the six stacked cards made the column about 250 px taller than the course at the same width). Detailed timing now starts at about 1430 px page height, about 220 px higher than before. Training Mode: the card sits directly under the clock and the dashboard is 316 px tall, leaving no unused space below the course. At 1366×768 the unused space is 224 px. The narrower 1366 course is the main reason for the extra gap.
- Limitation: the course and the full dashboard are not both above the fold at 1920×1080 or at smaller desktop sizes. Reducing the three cards further would mean shrinking their text or lamps, which the brief rules out.

## WP6A — Shared full-page background and section styling

- Background: the owner-selected `src/assets/pylontrack-hero.webp` is a shared fixed layer (`src/components/layout/SiteBackground.tsx`) behind the public routes. The layer is rendered once by `SiteLayout`, not per page. Position is `object-cover` with an object-position that keeps the aircraft and pylons in frame on desktop and mobile. The layer has no tiling and no parallax. Reduced-motion users get no motion.
- Removed: the earlier SVG hero art (`racing-hero.svg`, `HeroArt.tsx`, `RacingHeroArt.tsx`) and the hero-specific image sizing.
- Panels: opaque section backgrounds were replaced with translucent graphite surfaces (`surface-panel`, `surface-footer`, `.section-heading`), scoped to `.public-site`. The simulator route keeps its opaque background.
- Simulator: the revised P2–P3 trajectory (a 10 m shift of the P2 and P3 corner centres) and the distinct P2 and P3 buzzer signals were accepted by the owner. The revised lap is about 4.856 s at 375 km/h with a 192 ms silent gap between P2 and P3. Simulator tests remain 74/74.
- Verification: `npm run check` (typecheck, ESLint, Prettier, Vitest 91/91 including 74/74 simulator tests, production build). Playwright 18/18. Axe (WCAG 2.0/2.1/2.2 A and AA) reports 0 violations on all eight routes at 1366 and 390 px. Horizontal overflow is 0 and there are no console errors. Keyboard focus order and focus-visible styles pass. Reduced-motion checks pass. `npm audit` reports 0 vulnerabilities.
- Limitation: at 390 × 844 the aircraft is partly covered by the text panel. This is accepted as a mobile composition limitation.
- Owner acceptance: the owner accepted the headline and introduction, header, conceptual course overview, the revised P2–P3 trajectory, distinct P2 and P3 buzzer signals, simulator usability, and the final shared full-page background and visual identity.

## WP6 — Final closeout

- Owner decisions: 8/8 APPROVED.
- Manual publication verification: 9/9 PASS.
- Earlier owner acceptances: WP5C audio 11/11 PASS and WP5C layout 9/9 PASS.
- Artwork: see [artwork.md](./artwork.md). The owner confirmed the artwork is AI-generated (ChatGPT), approved for public use, and free of known third-party infringement. It is recorded as AI-generated, owner-approved illustrative artwork. No exclusive copyright or open-source licence is claimed.
- Freeze: no design or feature changes are planned for v1.0.0.
- Status claims: no physical hardware test, competition approval, certification or endorsement is claimed.

## WP7 — Public release v1.0.0

- Repository: `C:\Releases\PylonTrack-Public`. The release history is a single initial commit, unpublished before this release.
- Publication scope: `main` only, with no tags and no GitHub Release.
- Pages: deployment uses the `pages.yml` workflow (manual, `publish: true`, ref `main`) with base path `/PylonTrack-Public/`. The `github-pages` environment may require owner approval.
- Publication scope: the public repository contains only the website source, documentation, tests and workflows. Private engineering material, diagnostics and screenshots are not included.

## v1.1.1 — Website news version correction

- Added the website version to the existing firmware news headline and preserved its publication timestamp of 3 December 2026 at 17:51 CET.
- Updated the website package metadata and documented the website versioning convention in the README.

## v1.2.0 — PT Orbital visual identity

- Integrated the official PT Orbital PNG artwork into the shared header and footer, Home hero, browser icons and social sharing metadata.
- Owner acceptance was 8/8 PASS.
- First published the branding announcement on 4 December 2026 at 21:51 CET. The timestamp comes from the successful GitHub Pages deployment.

## v1.2.1 — Software development milestone

- Owner acceptance was 5/5 PASS.
- First published the announcement on 4 December 2026 at 22:28 CET. The timestamp comes from the successful GitHub Pages deployment.

## v1.2.2 — Engineering Journey update

- Regrouped the roadmap into eleven engineering stages and added supporting achievements and the dated development snapshot.
- Added a vertical racing line and current-stage aircraft, configured by `currentStageId` in `src/content/journey.ts`.
- Final owner acceptance was 5/5 PASS.
- First published the revised announcement on 5 December 2026 at 08:13 CET. The timestamp comes from the successful GitHub Pages deployment.

## v1.2.3 — Visitor statistics and analytics

- Final owner acceptance was 5/5 PASS.
- Configured the registered Umami Cloud website ID and the owner-approved public controller name and privacy contact. Collection requires opt-in on the live site. The footer will show dated public aggregates once the first reviewed snapshot is available.
- Documented the private dashboard, consent and manual aggregate reporting in [analytics.md](./analytics.md).
- First published the announcement on 5 December 2026 at 09:19:29 CET, when consent-based collection became available on the live site. The timestamp comes from the successful GitHub Pages deployment.

## v1.2.4 — Simulator lap timing display

- Completed lap records include the lap number, elapsed milliseconds and cut count from the aircraft's registered judging events. The timing history identifies cut laps and highlights the shortest clean lap or tied clean laps.
- Completed laps include P1 Reaction Time from the associated entry and exit crossings. The displayed average uses valid measurements from completed laps at their original precision.
- Individual time slips use an 80 mm monochrome receipt layout and list CUT 2 separately from completed laps. CSV exports keep the existing millisecond and cut count fields. `best_lap_ms` reports the best clean lap. The appended `lap_N_p1_reaction_s` and `avg_p1_reaction_s` fields store numeric seconds, and `terminal_cut_lap` identifies the lap interrupted by a second cut.
- Owner acceptance was 9/9 PASS. The owner approved publication to GitHub Pages.
- Round and Heat default to 1 and are captured together when preparation starts. Individual slips identify the round, heat, starting lane and available aircraft colour. CSV rows include `round_number` and `heat_number`.
- Full heats release lanes at 0, 1000 and 2000 ms on the heat clock. Timing, judging events and the receipt flight log use each aircraft's start as zero. CSV exports the start offset and lane colour.
- The individual Slip action keeps the compact print layout mounted through the browser print lifecycle. The receipt includes separate lap details for P1 crossings, cumulative time and pylon-specific cuts.
- First published on 5 December 2026 at 19:22:48 CET. The timestamp comes from the successful GitHub Pages deployment.

## v1.2.5 — First physical bench test rig assembled

- The mechanical rig was assembled on 5 December 2026. The owner checked its rigidity. UWB electronics integration and controlled bench measurements are upcoming.
- Hardware & Mechanical Preparation remains the current Engineering Journey stage. It records the completed assembly milestone and links to the announcement.
- The four reviewed photographs use compact responsive thumbnails and metadata-stripped WebP files. The owner accepted all three final checks and authorised publication.
- First published on 5 December 2026 at 21:25:19 CET. The timestamp comes from the first successful GitHub Pages deploy step.

## v1.2.6 — Project Purpose and Editorial Clarifications

- Clarified PylonTrack's independent, non-commercial engineering objectives, acknowledged related development initiatives and expanded the project purpose to include competition judging and independent training with feedback at all three pylons.
- Owner acceptance was 4/4 PASS. The owner requested the final training description and authorised publication.
- First published on 6 December 2026 at 14:54:47 CET. The timestamp comes from the first successful GitHub Pages deploy step.

## v1.3.0 — Development Methodology

- Added the methodology route and linked it with the Development and About pages.
- Integrated the approved Baseline 001 public metrics release `2026-12-06.4` using schema `1.1.0`.
  The page preserves the historical 4 December 2026 inventory and the separate supplementary
  activity window. The calculator estimates facility electricity for recorded coding-agent inference
  from the release's conditional benchmark cases.
- The provider-neutral presentation uses functional AI roles and reconciled development-agent
  aggregates. The owner accepted all 12 Gate G2 checks and all five provider-neutral checks
  and authorised publication.
- First published on 6 December 2026 at 23:33:22 CET. The timestamp comes from the first successful GitHub Pages deploy step.

## v1.3.1 — First Verified Physical UWB Communication

- Added one Latest Updates entry and one dated Engineering Journey achievement. The 24
  December 2026 physical transmission and 25 December 2026 verified recording are described
  separately.
- Set Hardware Integration & Bench Testing as the active stage and updated current hardware
  status. Repeated transmissions, receiver clock compensation and controlled timing measurements
  are next.
- The owner passed all six acceptance checks, including the final Engineering Journey adjustment,
  and authorised publication.
- First published on 25 December 2026 at 17:59:41 CET. The timestamp comes from the first
  successful GitHub Pages deploy step.
