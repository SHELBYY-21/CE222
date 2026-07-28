# CE Empire Control Center

Cursor plugin for building **CE Empire Control Center** — a premium enterprise operations and governance dashboard for MCP server access, financial database analytics (read-only), GitHub repositories, Vercel deployments, and approval-based AI code-change proposals.

This is **not** a trading terminal or crypto exchange. Prioritize safety, trust, readability, and approval workflows.

## Install

### Local (immediate)

This plugin is available at:

```text
~/.cursor/plugins/local/ce-empire-control-center/
```

Cursor discovers local plugins automatically — no extra install step.

### From this repository

1. Clone or open `CE222`
2. Copy or symlink the plugin root to `~/.cursor/plugins/local/ce-empire-control-center/`
3. Reload Cursor if needed

## Components

| Type | Path | Purpose |
| --- | --- | --- |
| Rules | `rules/` | Design tokens, governance UX, accessibility |
| Skills | `skills/` | Implement overview, apply tokens, change requests |
| Project skill | `.cursor/skills/ce-empire-control-center/` | Agent entrypoint for Control Center UI work |
| Project skill | `.cursor/skills/all-netlify/` | Index/router for the Netlify platform skill pack |
| Netlify skills | `.agents/skills/netlify-*` | Official Netlify platform skills (deploy, config, functions, …) |
| Agents | `agents/` | Dashboard implementation specialist |
| Commands | `commands/` | Scaffold overview, review governance UX |
| References | `references/` | Design tokens CSS + high-fidelity HTML mockup |

## Visual direction (summary)

| Token | Value |
| --- | --- |
| Background | `#070A12` |
| Surface | `#101522` |
| Primary accent | `#38F28C` |
| Secondary accent | `#42D7FF` |
| Text | `#F5F7FA` / `#94A3B8` |
| UI font | Inter or Manrope |
| Display font | Space Grotesk |
| Mono font | JetBrains Mono |

Desktop canvas: **1440 × 1024**. Sidebar **256px**, top bar **72px**.

## Information architecture

- **Primary nav:** Overview, MCP Tools, Data Access, Repositories, Deployments, Automations, Audit Log
- **Bottom nav:** Security Center, Settings
- **Overview modules:** KPI row, MCP activity + security posture, recent requests + change requests, operational guidance

## Safety defaults

- Never expose tokens, database URLs, account numbers, or raw financial records
- Write-capable actions require two-step confirmation (type `ENABLE WRITE ACCESS`)
- Code changes always propose a branch + PR — never direct production edits
- Security warnings open a right-side drawer (not a blocking modal)

## Quick start for agents

1. Read `rules/ce-empire-design-system.mdc` and `references/design-tokens.css`
2. Open `references/operations-overview-mockup.html` as the visual source of truth
3. Use skill `implement-operations-overview` for the Overview page
4. Use skill `governance-change-requests` for PR / write-access flows

## Netlify skills

All official Netlify agent skills from [`netlify/context-and-tools`](https://github.com/netlify/context-and-tools) live in `.agents/skills/`. Use `.cursor/skills/all-netlify` to pick the right one.

```bash
npx skills add netlify/context-and-tools --skill '*' --yes
```

## License

MIT
