# PylonTrack Public Website: approved requirements

Status: approved by the project owner for WP0 and WP1, based on the owner's approval brief. The original master prompt is not yet available in this repository. Once the owner supplies it, the owner should confirm that this summary matches it, and any differences should be recorded in the [development log](./development-log.md).

This document is public. It contains no private engineering details, personal paths, or unverified figures.

## 1. Purpose

A public information website for PylonTrack, an experimental engineering initiative. It explains the project, shows its development status, and provides a conceptual, public-only simulator in a later work package.

## 2. Status and claims

- The project is an experimental engineering initiative.
- The website must not imply certification, competition approval, or endorsement by any external organisation.
- Performance figures, physical test results, and detailed private engineering information must not be published unless verified and approved.
- Development states must be clearly labelled.
- Historical claims must not go beyond the information the owner has provided.

## 3. Technology

Approved stack:

- React, TypeScript (strict), Vite.
- Tailwind CSS, Lucide icons.
- SVG or Canvas for future simulator visualisation.
- Framework-independent TypeScript simulation logic.
- Vitest (unit tests) and Playwright (browser tests).
- GitHub Actions and GitHub Pages.
- Hash-based application routing.

Constraints:

- A static frontend only. No backend infrastructure.
- Current, mutually compatible, stable dependency versions.
- No unnecessary dependencies.

## 4. Routes

Home, How it works, Live Simulator, Development, Videos, Support, Community, and About. Each route has a professional layout. External links are configured centrally, and unconfigured links are shown as pending and are not clickable.

## 5. Content configuration

Structured data for website configuration, navigation, external links, development milestones, development updates, media items, and public project information. Defaults are safe and placeholders are clearly marked.

## 6. External links and branding

- Links not yet supplied by the owner are not clickable. They are configured as missing.
- Items awaiting owner supply: the Swedish SPI Facebook group, YouTube channel and videos, fundraising campaign, contact information, approved photographs and media, and final branding assets.
- Until final branding is supplied, a typographic wordmark is used.
- Copyrighted photographs may be used only with confirmed usage rights.
- Original CSS, SVG, and geometric design elements are allowed.

## 7. Visual identity

- Dark graphite backgrounds, high-contrast typography, electric cyan and restrained blue accents.
- Technical grid elements, aviation and race-telemetry inspiration, subtle motion, clear race-status colours.
- Responsive layouts, consistent spacing, and reusable design tokens (colour, type, spacing, borders, shadows, breakpoints, interactive states, race-status indicators).
- Must not look like a generic corporate or software template.

## 8. Simulator (WP3, owner accepted)

These are the approved assumptions for a public conceptual demonstration. They are not measured results, and the simulator is not claimed to be FAI compliant.

**Course geometry**

- Official reference: FAI Sporting Code, Volume F3 Pylon Racing, 2026 edition, section 5.2.16, page 12. The owner has confirmed the dimensions against this source.
- Triangle sides: 180 m (Pylon 1 to Pylon 2), 180 m (Pylon 1 to Pylon 3), and 40 m (Pylon 2 to Pylon 3). The derived perpendicular distance is approximately 178.885 m. Equal scaling on both axes.
- Nominal lap distance is 400 m. Nominal race distance for 10 laps is 4000 m.
- Nominal and actual distances are kept separate. The actual simulated trajectory includes the arcs flown around pylons, which at the 20 m assumed radius adds about 125.7 m per lap.
- The start-finish line placement is not verified. The current placement is a configurable demonstration assumption: about 30 m from the Pylon 2 and Pylon 3 base line.
- Pylon rounding radius of 20 m is an initial simulation assumption, not an official requirement. It is configurable per aircraft. The heat demonstration uses 19 to 21 m.

**Flight and timing**

- Modes: single-aircraft training, and three-aircraft full heat. Each runs a ten-lap demonstration race.
- Aircraft fly counterclockwise, making left-hand turns only. Pylon sequence is P1 → P2 → P3 → P1. With Pylon 1 on the right, aircraft approach Pylon 1 along the lower leg and return towards Pylon 2 along the upper leg.
- Lap timing comes from the actual trajectory length and the aircraft speed. Demonstration speeds are 350 to 400 km/h. Timing uses integer milliseconds and does not depend on animation speed.
- Aircraft icons rotate continuously to match the direction of travel.
- A 60-second preparation countdown, with a starter-controlled jump to 10 seconds.

**Signal lights**

- One pilot signal box per aircraft: one large round TURN lamp with a horizontal CUT bar directly below it. There is no separate DOUBLE CUT lamp.
- Round lamp: off on the near side of the Pylon 1 judging plane with no cuts; lit on the far side. It is not linked to the turning arc.
- CUT bar: off with no cuts; lit after the first simulated cut and stays lit for the rest of the race.
- After the second simulated cut, the round lamp blinks continuously, overriding judging-plane behaviour. The blink persists until the race is reset.
- Race reset turns all lamps off.
- With reduced-motion preferences, the round lamp stays solid instead of blinking, and the DOUBLE CUT text carries the indication.
- These are simulated indications, kept separate from race penalty logic.

**Audio feedback (optional)**

- Generated in the browser with the Web Audio API. No audio files or external dependencies are used.
- Single-aircraft training: a confirmation beep for each valid passage of Pylon 1, 2 and 3 (one beep per passage, none for a passage replaced by a cut), a warning tone for a cut, a distinct double warning for a second cut, countdown beeps for the final 10 seconds, a start signal, and a finish signal.
- Sound is on by default in training mode and off by default in full heat mode, where the user selects one aircraft to follow.
- Controls: sound on or off, volume, and countdown sounds on or off.
- Browsers allow sound only after a user gesture, so sound starts from the first click on the simulator.
- Audio is generated from simulation state, not animation frames. Events are emitted once, so re-renders, speed changes or pausing cannot repeat or overlap them.
- Audio is independent of any PylonTrack detection logic.

**Scenarios and presentation**

- Deterministic demonstration scenarios: clean race, single cut, double cut, and mixed performance (heat only). Random cuts are not used.
- A scripted cut is flown as an early turn whose turn centre lies inside the course. The aircraft never reaches the far side of that pylon's judging plane during the passage, so the cut is judged by the plane crossing and not by distance or radius. Timing, lamps, results and exports all derive from this same flight path.
- Judging is sequential per aircraft (P1 → P2 → P3 → P1). A valid passage advances the expected pylon immediately. A missed passage is cut at its simulator-specific completion boundary. Association relies on known simulated trajectory geometry. This is a public conceptual demonstration, not the physical UWB judging architecture, and it is not physical hardware validation.
- Training Mode includes a predefined "Deep recovery at P2" scenario. The aircraft flies a legitimate deep recovery beyond the P2–P3 baseline, and both P2 and P3 are judged valid.
- Course view supports fit, zoom, icon size, optional trails, and an optional judging-plane overlay.

**Results**

- The results view lists each aircraft's identification, starting position, completed laps, lap times, best lap, raw race time, cut count, and status.
- Printable individual time slips and printable full heat results include PylonTrack branding and a simulation disclaimer.
- CSV export contains raw timing only.
- Demonstration-only race logic, not FAI rules: a single cut adds a penalty equal to one average lap (raw time divided by the lap count) to the raw time, and a double cut disqualifies the aircraft from ranking. These rules are illustrative only and must not be presented as official.
- Official penalties and adjusted race times are not implemented. They must not be added until the applicable FAI rules have been verified.

**Constraints**

- Must be clearly identified as a public conceptual demonstration.
- Must not contain proprietary detection algorithms.

## 9. Intellectual property and licensing

- The public website repository is independent of the private PylonTrack engineering repository and the private firmware repository.
- No private source files may be accessed, imported, copied, or referenced. No automated connections to private repositories.
- No open-source licence may be added without explicit owner approval. The current status is `UNLICENSED`.
- Third-party dependency licences must be respected.
- All public code and assets must be treated as publicly inspectable.

## 10. Work-package boundary

| WP  | Scope                                                                                                     |
| --- | --------------------------------------------------------------------------------------------------------- |
| WP0 | Architecture, information architecture, design direction, simulator architecture, content boundary (done) |
| WP1 | Application foundation, design system, components, routes, content configuration, tests, documentation    |
| WP2 | Public content pages (done, owner accepted)                                                               |
| WP3 | Live simulator                                                                                            |
| WP4 | Public development progress dashboard                                                                     |
| WP5 | Background aircraft graphics, click-to-load YouTube playlist, branding and polish                         |
| WP6 | Final verification (quality gates, accessibility, confidentiality scan)                                   |
| WP7 | Publication (GitHub Pages enablement, release checks, publication blockers)                               |

Each work package starts only after owner approval. The owner must approve the first Git commit, any push, and any publication.

## 11. Operating permissions

Automated agents may inspect and modify files in the public workspace, install local npm dependencies, run local commands and tests, and create documentation. Agents must not access private repositories, push, publish, change repository or Pages settings, install global software, request administrator rights, introduce paid services, or publish private engineering information.
