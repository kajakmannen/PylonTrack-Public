# Copilot instructions

This is the public PylonTrack website: a static React, TypeScript (strict), and Vite application deployed to GitHub Pages under `/PylonTrack-Public/`.

- Follow [AGENTS.md](../AGENTS.md) for scope, IP, and verification rules.
- Use hash-based routes (`#/technology`, and so on). Do not add a router library or server-side routing.
- Put content in `src/content/` and types in `src/types/content.ts`. Do not hard-code external URLs in components.
- Use `ExternalLink` for outbound links. Unconfigured links must stay non-clickable.
- Use the design tokens in `src/styles/index.css` (Tailwind `@theme`) and the reusable components in `src/components/ui/`.
- Keep simulation logic framework-independent (no React imports) when it is added.
- Use TypeScript strictness: avoid `any`, prefer explicit types, and handle `undefined` from indexed access.
- Write tests with Vitest and Testing Library in `tests/`, and browser tests in `e2e/`.
- Run `npm run check` before finishing a change.
- Only comment code that needs clarification.
