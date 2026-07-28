---
name: apply-ce-empire-tokens
description: Apply CE Empire Control Center design tokens, typography, button system, and surface styles when building or restyling UI. Use for theme setup, CSS variables, component variants, and visual QA against the mockup.
---

# Apply CE Empire tokens

## When to use

Bootstrapping theme CSS, aligning components to the design system, or fixing visual drift from the Operations Overview mockup.

## Steps

1. Import or copy variables from `references/design-tokens.css`.
2. Set document fonts:
   - UI: Inter or Manrope
   - Display: Space Grotesk (titles, large metrics)
   - Mono: JetBrains Mono (IDs, timestamps, commands, technical status)
3. Map components to token roles — do not invent new brand colors.
4. Implement button variants and states from the design-system rule.
5. Verify against `references/operations-overview-mockup.html` at 1440×1024.

## Do

- Thin glass borders, soft shadows, 16–20px panel radius
- Subtle emerald radial glow only behind key status cards
- Clean line icons

## Don’t

- Excessive neon, multi-stop gradients, cyberpunk grids
- Emoji as UI icons
- Trading-terminal visual metaphors
