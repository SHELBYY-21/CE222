---
name: scaffold-overview
description: Scaffold the CE Empire Control Center Operations Overview page structure from the plugin mockup and design tokens.
disable-model-invocation: true
---

# Scaffold Overview

Build or refresh the **Operations Overview** page for CE Empire Control Center.

## Instructions

1. Follow skill `implement-operations-overview`.
2. Use `references/operations-overview-mockup.html` as the layout source of truth.
3. Apply `references/design-tokens.css` / design-system rule for all styling.
4. Include:
   - Sidebar + top command bar shell
   - Header actions (Export Audit Report, Run Health Check with loading → toast)
   - Four KPI cards
   - MCP Tool Activity + Security Posture
   - Recent MCP Requests + Controlled Change Requests
   - Operational Guidance row
5. Wire governance behaviors (security drawer, no exposed secrets).
6. Ensure accessibility: focus rings, aria-labels on icon buttons, non-color-only status.
