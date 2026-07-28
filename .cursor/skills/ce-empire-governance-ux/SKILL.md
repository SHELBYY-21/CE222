---
name: ce-empire-governance-ux
description: Governance and security UX for CE Empire — approvals, secrets, and write-access controls.
---

# CE Empire governance UX

This product is an enterprise operations and governance console. Optimize for trust and controlled change — not speed-at-all-costs trading UX.

## Never expose in UI

- Authentication tokens / API keys
- Database connection URLs or credentials
- Account numbers or raw financial records
- Secrets in toasts, tables, tooltips, or logs panels

Show redacted labels (e.g. `••••-prod-ro`) and policy chips instead.

## Write capability

Any action that could enable write access requires a **two-step** confirmation:

1. Show impact and scope (tools, environments, data domains).
2. Require typing exactly: `ENABLE WRITE ACCESS` before approval.

Disabled write actions use muted red/amber tone, lock icon, and helper tooltip.

## Code change requests

Before submit, always show:

- Branch name
- Files affected
- Deployment impact
- Approval owner

Generate a proposal that creates a **branch + pull request**. Never apply a direct production change from the UI.

## Security warnings

Open a **right-side detail drawer**, not a disruptive modal. Keep the dashboard context visible.

## Health check

“Run Health Check” → inline spinner on the button → compact success toast with timestamp. Do not block the whole page.

## Change request card states

- Requires review — actionable primary/secondary CTA
- Draft proposal — inspect
- Disabled by policy — lock icon, muted danger/amber, “Security review” only

## Framing

Copy must describe MCP access, infrastructure health, and controlled requests. Avoid casino, exchange, or “live PnL” language.
