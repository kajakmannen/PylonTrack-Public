# ADR 0003: Non-clickable pending external links

## Status

Accepted.

## Context

External links (Facebook group, YouTube, fundraising, contact) are not yet available. Publishing broken or placeholder links would mislead visitors.

## Decision

Store all external URLs in `src/content/links.ts`. Only absolute `https://` URLs are treated as configured. `ExternalLink` renders an `aria-disabled` element with a "link pending" label and no `href` when a URL is not configured.

## Consequences

- Links appear only when the owner supplies real URLs.
- Tests and Playwright assert that no pending link is clickable.
- Adding a link requires a configuration change only, not component changes.
