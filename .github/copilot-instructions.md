Always follow Spec-Driven Development.

Before implementing, read:
1. specs/001-affiliate-links-hub/spec.md
2. specs/001-affiliate-links-hub/plan.md
3. specs/001-affiliate-links-hub/tasks.md

Project rules:
- Stack: Next.js App Router + TypeScript
- Data source: published Google Sheet CSV
- Show affiliate items from TikTok Shop and Shopee
- Support search and platform filter
- Track click events to GA4 if available
- Also POST tracking events to /api/track-click
- Never block outbound navigation if tracking fails
- Keep implementation simple and production-friendly