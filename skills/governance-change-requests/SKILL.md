---
name: governance-change-requests
description: Implement CE Empire controlled change-request and write-access approval flows — PR proposals, policy-disabled actions, two-step ENABLE WRITE ACCESS confirmation, and security drawers. Use for Automations, Security Center, and request review UI.
---

# Governance change requests

## Change request cards

For each proposal show title, repository (when known), status, and one clear CTA:

| Status | Treatment | CTA |
| --- | --- | --- |
| Requires review | Amber indicator + actionable | Review PR |
| Draft proposal | Neutral | Inspect |
| Disabled by policy | Lock icon, muted red/amber | Security review |

## Before submitting a code change

Display and confirm:

1. Branch name
2. Files affected
3. Deployment impact
4. Approval owner

Outcome must be **branch + pull request**, never a direct production write.

## Enable write access (two-step)

1. Dialog 1: impact + scope (which tools/environments).
2. Dialog 2: user must type `ENABLE WRITE ACCESS` exactly.
3. Destructive styling stays outline until confirmed; then proceed carefully with audit logging.

## Security drawer

Certificate / policy warnings open a right-side drawer with detail, remediation steps, and link to Security Center. Preserve page context.

## Copy tone

Operations, policy, and approval language. No trading, exchange, or speculative finance framing.
