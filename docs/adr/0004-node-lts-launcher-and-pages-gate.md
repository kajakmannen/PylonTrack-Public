# ADR 0004: Node.js LTS pin, process-scoped launcher, and gated Pages deployment

## Status

Accepted. The `engines` field is set to `>=26.13.1 <27` by owner approval.

## Context

- The portable Node.js 26.13.1 install is outside the repository and must not be hardcoded into committed files.
- Node 26 is the current LTS line. Node 24 and 22 are older LTS lines. Node 20 is end-of-life.
- The initial workflow deployed to GitHub Pages on every push to `main`. The first baseline push would therefore have published the site without owner approval.
- GitHub Actions were referenced by mutable tags.

## Decision

1. **Node version**: `.nvmrc` pins `26.13.1`. `package.json` `engines` is `>=26.13.1 <27`. CI and Pages workflows read `.nvmrc` through `node-version-file`. Node is not changed on the owner's machine.
2. **Launcher**: `scripts/dev.ps1` finds Node in this order: `PYLONTRACK_NODE_DIR`, an existing `node` on PATH, then the newest `node-v*` folder under `%LOCALAPPDATA%\PylonTrackTools`. It prepends that folder to `$env:Path` for the current process only and runs an npm script.
3. **Pages gate**: `pages.yml` runs only on `workflow_dispatch`, with a `publish` input defaulting to false. The deploy job also requires `github.ref == 'refs/heads/main'`. Pushing never publishes.
4. **Action pinning**: all third-party actions are pinned to full commit SHAs, with the release version as a comment.
5. **Ignore rules**: local secrets, environment files, machine-local editor settings, and build outputs are excluded.

## Consequences

- The owner must still enable GitHub Pages and should add a required-reviewer protection rule on the `github-pages` environment. This repository does not configure either.
- Node 22 and 24 are not supported by `engines`. Changing the LTS line requires a new ADR.
- The pinned action majors have not yet been exercised on GitHub-hosted runners. The first CI run is the test.
- Node 26 must be available on the runner. `setup-node` with `.nvmrc` is expected to provide it.
