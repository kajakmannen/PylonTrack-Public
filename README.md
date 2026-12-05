# PylonTrack Public Website

Public website for **PylonTrack**, an experimental engineering initiative exploring pylon-turn timing and detection for model racing aircraft.

> **Development status:** Experimental. This site is a static frontend. It does not imply certification, competition approval, or endorsement by any external organisation.

## Stack

- React 19 and TypeScript (strict)
- Vite 8
- Tailwind CSS 4
- Lucide icons
- Vitest and Testing Library (unit and component tests)
- Playwright (browser smoke tests)
- ESLint (type-aware) and Prettier
- GitHub Actions and GitHub Pages
- Hash-based routing (no backend)

## Requirements

- Node.js 26.13.1 (current LTS), pinned in [.nvmrc](./.nvmrc). Other versions are not verified.
- npm 11 (bundled with Node 26.13.1).

## Local development

The recommended way to run the project on Windows is the launcher, which adds Node.js to the PATH of the current PowerShell process only:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\dev.ps1
```

The launcher finds Node.js in this order:

1. The folder in the `PYLONTRACK_NODE_DIR` environment variable (the folder that contains `node.exe`).
2. A `node.exe` already on PATH.
3. The newest `node-v*` folder under `%LOCALAPPDATA%\PylonTrackTools`.

To run another npm script, pass `-Script`, for example `-Script check` or `-Script test:e2e`.

Without the launcher, with Node.js on PATH:

```powershell
npm install
npm run dev
```

The dev server runs at `http://localhost:5173/`.

## Scripts

| Command                           | Purpose                                                    |
| --------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                     | Start the Vite dev server                                  |
| `npm run build`                   | Type-check and produce the production build in `dist/`     |
| `npm run preview`                 | Serve the production build locally on port 4173            |
| `npm run typecheck`               | TypeScript check for app and tooling configs               |
| `npm run lint`                    | ESLint with type-aware rules                               |
| `npm run format` / `format:check` | Prettier write / check                                     |
| `npm run test`                    | Vitest unit and component tests                            |
| `npm run test:e2e`                | Playwright smoke tests (builds and previews automatically) |
| `npm run check`                   | Typecheck, lint, format check, and unit tests              |

The first Playwright run needs a browser: `npx playwright install chromium`.

## GitHub Pages

The production build uses the base path `/PylonTrack-Public/`. Override it with `VITE_BASE_PATH` if the site is deployed elsewhere. Routing uses hash URLs (for example `#/technology`), so no server-side rewrites are required.

Deployment is handled by `.github/workflows/pages.yml`. It runs only when started manually (workflow_dispatch). Pushing to `main` never publishes the site. A publish run also requires the `publish` input to be set to true, and it deploys only from `main`. Pages settings, including any environment protection rules for `github-pages`, are an owner action and are not configured by this repository.

## Website update log

Website versions are independent of firmware versions. Update the version in `package.json` and `package-lock.json` for each public website release.

- Increment the patch version for news entries, content updates and minor public-facing corrections.
- Increment the minor version for new website features, significant functionality improvements and visual identity updates.
- Increment the major version for fundamental website changes.

Internal test-only maintenance does not require a public website version increment.

For each new public website update, add a headline, short description, website version and optional internal link in [`src/content/websiteUpdates.ts`](./src/content/websiteUpdates.ts). For a correction to an existing entry, edit it in place and preserve its original `publishedAt`. Leave `publishedAt` as `null` while drafting a new entry. Production builds omit preview entries. During the owner-approved release, record the successful deployment's actual timestamp in ISO 8601 with `Z` or an explicit offset, and publish the completed entry. For historical updates with an unknown publication time, enter the ISO date. The Home page displays publication times in Europe/Stockholm.

## Maintaining the Engineering Journey

[`src/content/journey.ts`](./src/content/journey.ts) defines the stages and the authoritative `currentStageId`. When verified engineering progress changes the primary focus, update the affected stage statuses and set `currentStageId` to the stable ID of the new current stage. The aircraft, label and speedline follow that ID. A website release alone is insufficient reason to advance the marker.

For each public release, review the Latest Updates announcement and website version alongside the stage statuses, supporting achievements and current aircraft position. Update the development statistics and snapshot date when a new verified audit is available.

## Configuration

Site content lives in `src/content/`:

- `site.ts`: site name, tagline, and development status
- `links.ts`: external links (Facebook group, YouTube, fundraising, contact). Empty values render as non-clickable "link pending" states.
- `navigation.ts`: route list
- `milestones.ts`, `updates.ts`, `media.ts`: development and media data

Content types are defined in `src/types/content.ts`.

## Documentation

- [docs/analytics.md](./docs/analytics.md) covers analytics setup, consent and the public visitor snapshot.
- [docs/requirements.md](./docs/requirements.md): approved, public-safe project requirements
- [AGENTS.md](./AGENTS.md): rules for contributors and automated agents
- [docs/architecture.md](./docs/architecture.md): structure and design system
- [docs/work-packages.md](./docs/work-packages.md): work package tracker
- [docs/development-log.md](./docs/development-log.md): development log
- [docs/adr/](./docs/adr/): architecture decision records

## Licence

No open-source licence has been granted. `package.json` is marked `UNLICENSED`. Licence selection requires explicit owner approval.
