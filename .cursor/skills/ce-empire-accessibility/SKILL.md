---
name: ce-empire-accessibility
description: Accessibility requirements for CE Empire Control Center (AA, focus, labels, touch).
---

# CE Empire accessibility

- Meet **WCAG AA** contrast for text and interactive controls on `#070A12` / `#101522`.
- Keyboard-visible **focus rings** use cyan `#42D7FF` (`focus-visible`).
- Status is never color-only: pair color with **icon + text label** (e.g. green dot + “Operational”).
- Mobile touch targets: minimum **44×44px**.
- Every icon-only control needs an accessible name (`aria-label` or visually hidden text).
- Tables: associate headers; provide a text alternative when converting to card rows on small screens.
- Live regions: use polite announcements for health-check toasts and async result chips.
- Drawers and dialogs: focus trap, Escape to close, restore focus to trigger.
- Two-step write confirmation: the typed phrase field must be labeled; error text must be linked via `aria-describedby`.
