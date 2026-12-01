# AGENTS.md

Instructions for AI agents and contributors working in this repository.

## Scope

This repository is the **public** PylonTrack website. It is independent of the private PylonTrack engineering repository and the private firmware repository.

- Do not access, import, copy, reference, or create automated connections to private repositories or their files.
- Do not publish private engineering information, detection algorithms, unverified performance figures, or physical test results.
- Do not imply certification, competition approval, or external endorsement.
- Do not add an open-source licence without explicit owner approval.
- Do not push, publish, change GitHub settings, install global software, or request administrator rights unless the owner explicitly authorises it.

## Working rules

- Keep changes surgical and within the requested scope.
- Use the approved stack: React, TypeScript (strict), Vite, Tailwind CSS, Lucide icons, Vitest, Playwright, GitHub Actions, GitHub Pages, hash routing. Avoid new dependencies unless necessary.
- The application is a static frontend. Do not add backend services.
- Framework-independent simulation logic belongs in `src/simulator/` (WP3). Keep it free of React imports.
- Unconfigured external links must not be clickable. Use `ExternalLink`, which enforces this.
- Public copy must use clearly labelled development states and must not expand historical claims.
- Comment code only where clarification is needed.
- Run `npm run check` and `npm run test:e2e` before reporting work as complete. Report any command that could not run.

## Verification checklist

1. `npm run typecheck`
2. `npm run lint`
3. `npm run format:check`
4. `npm run test`
5. `npm run build` (confirm asset paths start with `/PylonTrack-Public/`)
6. `npm run test:e2e` (requires `npx playwright install chromium` on first use)

## Agent roles

Role definitions below describe responsibilities. Custom agent files are not yet configured in this repository.

- **Implementation agent**: makes scoped changes that follow this document and the work package tracker.
- **Verification agent**: runs the checklist above and reports results without changing scope.
- **Security and IP Reviewer (read-only)**: reviews changes for private-information leakage, licence and third-party compliance, unverified claims, and private-repository references. This role must not edit files, install packages, or push changes.

## Work package process

Work is tracked in [docs/work-packages.md](./docs/work-packages.md) and recorded in [docs/development-log.md](./docs/development-log.md). Each work package ends with an owner approval gate. Do not begin the next work package without approval.
