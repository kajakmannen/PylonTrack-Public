# ADR 0002: Hash-based routing with a small custom router

## Status

Accepted.

## Context

GitHub Pages serves static files and cannot rewrite unknown paths to `index.html`. Routes must survive a direct load or refresh.

## Decision

Use hash URLs (`#/technology`). Implement a small router in `src/lib/router.ts` (subscribe, current path, navigate) instead of adding a routing library.

## Consequences

- Deep links work on GitHub Pages without a 404 workaround.
- No additional dependency. The router is small and covered by unit tests.
- Route transitions are simple. Nested routes would need extending the router.
