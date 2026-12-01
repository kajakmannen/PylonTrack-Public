# Architecture

## Overview

PylonTrack Public is a static single-page application. It is built by Vite into `dist/` and served by GitHub Pages under `/PylonTrack-Public/`. There is no backend, no database, and no runtime data fetching.

```
src/
  main.tsx              Entry point (mounts React, imports global styles)
  App.tsx               Hash route table, document titles, layout wiring
  lib/
    router.ts           Minimal hash router (subscribe, current path, navigate)
    links.ts            URL validation for external links
  types/content.ts      Content data types
  content/              Structured site data (config, links, navigation, milestones, updates, media)
  styles/index.css      Tailwind entry and design tokens (@theme)
  components/
    layout/             Navbar, mobile navigation, footer, site layout
    ui/                 Reusable components (buttons, status, cards, panels, headings, links)
  pages/                One component per route
tests/                  Vitest unit and component tests
e2e/                    Playwright smoke tests
```

## Routing

Routes are hash-based (`#/`, `#/technology`, `#/simulator`, `#/development`, `#/media`, `#/community`, `#/about`). Unknown hashes render the not-found page. The router is a small module, see [ADR 0002](./adr/0002-hash-routing.md).

## Content model

Content is typed data, not hard-coded JSX. External links are read from `src/content/links.ts`. A link is clickable only when its value is an absolute `https://` URL. Otherwise `ExternalLink` renders a non-interactive "link pending" state.

## Design system

- **Palette:** dark graphite backgrounds, electric cyan primary accent, restrained blue secondary accent, and a race-status palette (complete, progress, planned, experimental, pending, and blocked).
- **Typography:** high-contrast sans-serif headings with a monospaced telemetry style for labels and data.
- **Spacing, borders, shadows, breakpoints:** defined as Tailwind `@theme` tokens in `src/styles/index.css`.
- **Motion:** subtle, and disabled under `prefers-reduced-motion`.
- **Technical elements:** grid backdrops and SVG course diagrams drawn with original geometry.

Components in `src/components/ui/` consume these tokens. Pages compose the components and do not define new colours.

## Simulator (WP3, conceptual demonstration)

The simulator is framework-independent TypeScript in `src/simulator/`, rendered with SVG in `src/components/simulator/`. It is a public conceptual demonstration only and does not contain proprietary detection algorithms. Its approved assumptions are recorded in [requirements.md](./requirements.md). Course geometry and race behaviour are configurable. Unit tests cover the logic, and Playwright tests cover the page, including a full race with the blinking double-cut round lamp and a heat with print and CSV export.

Modules:

- `geometry.ts`: triangular course with nominal and actual lap lengths, configurable rounding radius and start-line offset, flight path (counterclockwise, left turns, circular arcs at each pylon), and pose along the path.
- `geometry.ts`: F3D triangle, judging planes and the rounded flight path, with a configurable turn radius per aircraft.
- `detection.ts`: judging-plane crossings sampled along the flight path, with cut classification from the pylon distance.
- `race.ts`: timing in integer milliseconds from flown distance and speed, passage schedule, signal states (round TURN lamp from the judging plane, CUT bar, blinking round lamp after a second cut), demonstration penalty and disqualification, trails, and session phases.
- `scenarios.ts`: deterministic training and full-heat scenarios (clean, single cut, double cut, mixed) with scripted cut times.
- `results.ts`: per-aircraft results, demonstration ranking, the simulation disclaimer, and CSV generation (raw times and demonstration-only penalties).
- `format.ts`: lap time and countdown formatting.
- `audio.ts`: pure audio event logic. `advanceAudio` turns simulation state into passage, cut, double-cut, countdown, start and finish events. A cursor ensures each event fires once.
- `sound.ts`: Web Audio tone player. It unlocks on a user gesture, applies volume, and stops the previous cue before starting a new one, so sounds never overlap.

The print stylesheet in `src/styles/index.css` shows only the `#print-sheet` element when printing.

## Testing

| Layer              | Tooling                          | Location                                  |
| ------------------ | -------------------------------- | ----------------------------------------- |
| Type checking      | `tsc` (strict)                   | `tsconfig.app.json`, `tsconfig.node.json` |
| Linting            | ESLint, type-aware               | `eslint.config.js`                        |
| Unit and component | Vitest, jsdom, Testing Library   | `tests/`                                  |
| Browser smoke      | Playwright (desktop and Pixel 7) | `e2e/`                                    |

CSS is disabled in Vitest. Responsive navigation is therefore verified in Playwright, not in jsdom.

## Build and deployment

- `vite.config.ts` sets `base` to `/PylonTrack-Public/` for builds and for `vite preview`, and `/` for the dev server. `VITE_BASE_PATH` overrides this.
- `.github/workflows/ci.yml` runs checks and tests on pushes and pull requests.
- `.github/workflows/pages.yml` builds for GitHub Pages on manual runs only. Publishing needs a manual run with `publish` set to true, on `main`.
