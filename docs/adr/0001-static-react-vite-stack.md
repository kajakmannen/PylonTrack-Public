# ADR 0001: Static React and Vite stack

## Status

Accepted (owner approval, WP0).

## Context

The public website needs a modern, accessible, responsive presence with a future interactive simulator. It must be hostable on GitHub Pages with no backend.

## Decision

Use React 19, TypeScript (strict), Vite 8, Tailwind CSS 4, Lucide icons, framework-independent TypeScript for simulation logic, Vitest, Playwright, GitHub Actions, and GitHub Pages.

## Consequences

- Build output is static and hostable on GitHub Pages.
- Simulation logic stays testable without a UI framework.
- TypeScript is pinned to 6.0.x while `typescript-eslint` does not support TypeScript 7.
