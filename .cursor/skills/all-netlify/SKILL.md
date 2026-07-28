---
name: all-netlify
description: Index and router for the full Netlify platform skill pack installed from netlify/context-and-tools. Use when the user asks for all Netlify skills, Netlify platform work broadly, or is unsure which Netlify skill applies (deploy, config, functions, edge, forms, AI gateway, database, blobs, and more).
disable-model-invocation: true
---

# All Netlify Skills

Official Netlify agent skills from [`netlify/context-and-tools`](https://github.com/netlify/context-and-tools), installed under `.agents/skills/`.

## How to use

1. Match the task to a skill below.
2. Read that skill's `SKILL.md` (and its `references/` only when needed).
3. Follow that skill's instructions — do not invent Netlify APIs that contradict it.

Reinstall or refresh the pack:

```bash
npx skills add netlify/context-and-tools --skill '*' --yes
```

Then remove `.agents/skills/skill-creator` if it was pulled in (not Netlify platform).

## Skill map

| Skill | Use when |
| --- | --- |
| `netlify-deploy` | Link sites, preview/prod deploys, CI deploys, deploy/runtime logs |
| `netlify-config` | `netlify.toml`, redirects, headers, env vars, deploy contexts, `[dev]` |
| `netlify-frameworks` | Vite/React, Astro, Next, Nuxt, SvelteKit, TanStack, Remix on Netlify; `netlify dev` |
| `netlify-functions` | Serverless functions, background/scheduled jobs, streaming APIs |
| `netlify-edge-functions` | Deno edge middleware, geo, request/response mutation |
| `netlify-forms` | HTML/AJAX forms, spam filtering, submissions |
| `netlify-blobs` | File/asset blob storage (not relational data) |
| `netlify-database` | Managed Postgres, Drizzle, migrations, preview branches |
| `netlify-caching` | CDN cache headers, SWR, purge, durable cache |
| `netlify-image-cdn` | `/.netlify/images` transforms and responsive images |
| `netlify-identity` | App auth: signup/login, OAuth, roles, protecting routes |
| `netlify-access-control` | Site perimeter: password, SSO/SAML, Secure Access vs Identity |
| `netlify-ai-gateway` | OpenAI / Anthropic / Gemini via Netlify without provider keys |
| `netlify-agent-runner` | Remote Claude/Codex/Gemini agent runs against the site/repo |
| `netlify-mcp-servers` | Host MCP servers on Netlify Functions |

Paths: `.agents/skills/<skill-name>/SKILL.md`.
