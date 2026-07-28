---
name: ce-empire-control-center
description: Build and revise the CE Empire Control Center enterprise operations dashboard — design tokens, Overview layout, MCP activity, security posture, governance approvals, and accessibility. Use when implementing Control Center UI, Operations Overview, MCP/governance screens, or when the user mentions CE Empire, Control Center, or the operations mockup.
disable-model-invocation: true
---

# CE Empire Control Center

Enterprise operations and governance console (not a trading terminal or crypto exchange). Prioritize safety, trust, readability, and approval workflows.

## Source of truth

1. Mockup: [references/operations-overview-mockup.html](../../../references/operations-overview-mockup.html)
2. Tokens: [references/design-tokens.css](../../../references/design-tokens.css)
3. Rules: `rules/ce-empire-design-system.mdc`, `rules/ce-empire-governance-ux.mdc`, `rules/ce-empire-accessibility.mdc`

## Visual tokens

| Role | Value |
| --- | --- |
| Background | `#070A12` |
| Surface | `#101522` |
| Emerald | `#38F28C` |
| Cyan focus | `#42D7FF` |
| Text | `#F5F7FA` / `#94A3B8` |
| UI / display / mono | Manrope or Inter / Space Grotesk / JetBrains Mono |
| Canvas | 1440 × 1024 · sidebar 256px · top bar 72px |

Thin glass borders, soft shadows, 16–20px panel radius, subtle emerald radial glow on key status cards only. Line icons — no emoji.

## Shell

- Left sidebar: CE brand, Production Workspace, primary nav (Overview → Audit Log), bottom nav (Security Center, Settings), Admin Operator card
- Active nav: emerald muted fill, slim green left border, white text
- Top bar: breadcrumb, global search, Production + live dot, notifications, Create Request, profile

## Overview build order

1. Shell (sidebar + top bar)
2. Header + Export Audit Report / Run Health Check
3. Four KPI cards
4. MCP Tool Activity (8) + Security Posture (4)
5. Recent MCP Requests (7) + Controlled Change Requests (5)
6. Operational Guidance (full width)
7. Interactions: health-check spinner → toast; security warning → right drawer; skeletons for chart/table

## Governance (required)

- Never show tokens, DB URLs, account numbers, or raw financial records
- Write enablement: two-step confirm; user must type `ENABLE WRITE ACCESS`
- Code changes: show branch, files, deployment impact, approval owner → branch + PR only
- Policy-disabled actions: lock icon + muted danger/amber + tooltip

## Accessibility

AA contrast · cyan `focus-visible` · status = color + icon + text · 44px mobile targets · `aria-label` on icon-only controls

## Related plugin skills

- `skills/apply-ce-empire-tokens`
- `skills/implement-operations-overview`
- `skills/governance-change-requests`
- Commands: `scaffold-overview`, `review-governance-ux`
- Netlify (Deployments / hosting): invoke skill `netlify` or see `.cursor/skills/netlify/SKILL.md`
