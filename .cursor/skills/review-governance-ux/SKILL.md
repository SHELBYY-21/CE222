---
name: review-governance-ux
description: Review the current CE Empire UI for governance, secrecy, approval-flow, and accessibility compliance.
disable-model-invocation: true
---

# Review governance UX

Audit the open dashboard implementation (or mockup) against CE Empire Control Center standards.

## Checklist

- [ ] No tokens, DB URLs, account numbers, or raw financial records visible
- [ ] Write-enable flows use two-step confirmation with typed `ENABLE WRITE ACCESS`
- [ ] Code changes show branch, files, deployment impact, approval owner; PR-only outcome
- [ ] Security warnings use a right drawer, not a hard-blocking modal
- [ ] Policy-disabled actions show lock + muted danger/amber + tooltip
- [ ] Status uses icon + text, not color alone
- [ ] Icon-only buttons have accessible names
- [ ] Focus-visible cyan rings present
- [ ] Product framing is operations/governance — not trading/crypto

## Output

List findings as **Blockers** / **Should fix** / **Notes**, with file references when available.
