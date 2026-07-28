---
name: netlify
description: Route and apply Netlify platform guidance across deploy, functions, edge functions, blobs, database, identity, image CDN, forms, config, CLI, frameworks, caching, and AI Gateway. Use when the user mentions Netlify, netlify.toml, Netlify Functions, Edge Functions, Blobs, Identity, Forms, Image CDN, AI Gateway, or deploying/hosting on Netlify.
disable-model-invocation: true
---

# Netlify (all platform skills)

Explicit entrypoint for Netlify work. Pick the matching skill below and read it before coding. Do not improvise platform APIs when a skill covers them.

## Skill map

| Need | Skill |
| --- | --- |
| API / serverless / scheduled / background | `skills/netlify-functions/SKILL.md` |
| Middleware, geo, request rewrite, A/B | `skills/netlify-edge-functions/SKILL.md` |
| File/asset object storage | `skills/netlify-blobs/SKILL.md` |
| Postgres / dynamic structured data | `skills/netlify-database/SKILL.md` |
| Image transform / responsive images | `skills/netlify-image-cdn/SKILL.md` |
| HTML form collection | `skills/netlify-forms/SKILL.md` |
| `netlify.toml` / redirects / headers | `skills/netlify-config/SKILL.md` |
| CLI, env vars, `netlify dev` | `skills/netlify-cli-and-deploy/SKILL.md` |
| Vite / Astro / TanStack / Next.js setup | `skills/netlify-frameworks/SKILL.md` |
| CDN cache / SWR / purge | `skills/netlify-caching/SKILL.md` |
| OpenAI / Anthropic / Gemini via gateway | `skills/netlify-ai-gateway/SKILL.md` |
| Auth / signup / OAuth / roles | `skills/netlify-identity/SKILL.md` |
| Link site + preview/prod deploy | `skills/netlify-deploy/SKILL.md` |

Always-on router: `rules/netlify-skills-router.mdc`.

## Non-negotiables

- `Netlify.env.get("VAR")` in functions — not `process.env`
- Secrets only via Netlify env vars
- Add `.netlify` to `.gitignore`
- Blobs = files/assets; Database = dynamic/relational data
- Prefer framework adapter patterns before hand-rolled Functions
- Identity: `@netlify/identity` only (no `netlify-identity-widget` / `gotrue-js`)

## Typical flows

1. **New site:** frameworks → config → cli-and-deploy / deploy
2. **API:** functions (or edge-functions if latency/geo)
3. **Uploads:** functions + blobs (+ image-cdn if images)
4. **App data:** database (+ migrations references under that skill)
5. **Auth:** identity → protect routes/functions
6. **AI features:** ai-gateway before pinning models or adding provider keys
