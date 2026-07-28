---
name: ce-empire-design-system
description: CE Empire Control Center visual design system — colors, type, surfaces, buttons, and layout.
---

# CE Empire design system

Use these tokens when implementing CE Empire Control Center UI. Do not present the product as a trading terminal or crypto exchange.

## Color

| Role | Hex |
| --- | --- |
| Canvas | `#070A12` |
| Surface | `#101522` |
| Elevated / glass | `rgba(16, 21, 34, 0.72)` with thin border `rgba(245, 247, 250, 0.08)` |
| Emerald accent | `#38F28C` |
| Emerald hover | `#5CFFA3` (subtle lime highlight) |
| Cyan accent / focus | `#42D7FF` |
| Text primary | `#F5F7FA` |
| Text muted | `#94A3B8` |
| Amber warning | `#F5B942` |
| Danger outline | `#F07178` |
| Active nav fill | `rgba(56, 242, 140, 0.12)` |

Key status cards may use a **subtle** emerald radial glow behind them. Avoid neon glow stacks, cyberpunk grids, and heavy gradients.

## Typography

- UI: Inter or Manrope
- Page titles and large metrics: Space Grotesk
- IDs, timestamps, commands, balances, technical statuses: JetBrains Mono

## Layout

- Desktop canvas: 1440 × 1024
- Fixed left sidebar: 256px
- Top command bar: 72px
- Workspace: scrollable; generous whitespace; low-noise hierarchy
- Corner radius: 16–20px on panels/cards; 12px on buttons
- Icons: clean line icons only (no emoji)

## Buttons

| Variant | Style |
| --- | --- |
| Primary | Emerald fill, near-black label (`#070A12`), medium weight, 12px radius |
| Secondary | Dark translucent surface, thin gray border, white label |
| Tertiary | Transparent, muted text; brighter on hover |
| Destructive | Red outline only; solid red only after confirmation |
| Disabled | Low-contrast dark gray + lock icon + tooltip |
| Icon | 40×40, dark glass, clear hover outline |

Implement states: default, hover, pressed, focus-visible, loading, success, error, disabled.

## Interaction

- Card hover: elevate ~2px, brighten border opacity
- Focus rings: cyan `#42D7FF`
- Skeleton loaders for tables and charts
- Tablet: sidebar → compact icon rail
- Mobile: sidebar → drawer; KPIs stack; tables → card rows

## Reference

- Tokens: `references/design-tokens.css`
- Mockup: `references/operations-overview-mockup.html`
