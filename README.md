# internetaesthetics.com

A field guide to the looks the internet has names for. Static Astro site, no client framework, served by a Cloudflare Worker that also runs a remote MCP server.

Live at https://internetaesthetics.com. MCP at https://internetaesthetics.com/mcp.

## Commands

- `pnpm dev`: dev server
- `pnpm build`: static site in `dist/`
- `pnpm check`: contract checks on `dist/` (one h1, unique titles and descriptions, canonicals, JSON-LD, image sizes and alt, internal links, outside links, dashes). Run after `pnpm build`.
- `pnpm test`: search ranking and the MCP server, with node's own test runner. The MCP tests read `dist/`, so run `pnpm build` first.
- `pnpm preview`: serve `dist/`
- `pnpm deploy`: build and deploy the Worker with wrangler
- `pnpm fonts`: re-download Inter, Geist Mono and the display-face subsets after entry names change

## Where things live

- `src/data/`: the collection as JSON (entries, families, pairs, references, covers). Imported once with `scripts/import_research.py` from the research folder, then edited here.
- `src/assets/refs/`: public domain and CC0 images, credited in `src/data/refs.json`.
- `src/lib/`: data helpers, prompts, structured data, and the entry shape shared by pages, JSON and Markdown.
- `src/scripts/find.ts`: search ranking, shared by the spotlight search and the MCP server.
- Agent files are endpoints in `src/pages/`: `llms.txt`, `llms-full.txt`, `aesthetics/[slug].md`, `api/v1/`, `search.json`, `sitemap.xml`.
- `worker/`: the Cloudflare Worker. Static assets from `dist/`; only `/mcp` runs code (`worker/mcp.ts`).

## MCP server

Stateless Streamable HTTP at `/mcp`, read only, no key. It reads the site's own built JSON through the assets binding, so it always matches the pages.

Tools: `search_aesthetics`, `get_aesthetic`, `list_aesthetics`, `list_families`, `get_prompt`, `match_palette`, `compare_aesthetics`.

```sh
claude mcp add --transport http internet-aesthetics https://internetaesthetics.com/mcp
```

## Analytics

PostHog (EU), through the `p1.ankush.one` proxy; settings in `src/lib/analytics.ts`. Only the live domain reports.

- Browser: a queueing stub in `src/layouts/Base.astro` loads the library once the page is idle. Pageviews, autocapture, heatmaps, web vitals, exceptions and replay (when enabled in PostHog), plus product events from `src/scripts/track.ts`: `search_*`, `copied`, `prompt_*`, `browse_*`, `identify_*`, `outbound_link_clicked`, `page_not_found`. Every event carries `site`, `page_type`, the aesthetic, family or pair, and `build`.
- Worker (`worker/analytics.ts`): `server_request` for agent files, the API, MCP, and any request from a client that is not a browser, with the agent named and Cloudflare's location data. MCP adds `mcp_initialize`, `mcp_tool_called`, `mcp_tools_listed`, `mcp_error` and more; its session id carries the client's name so every call can be attributed without server state. A browser's PostHog cookie ties its server requests to the same person.

## Deploys

Cloudflare Workers Builds deploys every push to `main`: build command `pnpm build`, deploy command `npx wrangler deploy`. Config is in `wrangler.jsonc`; caching and CORS for agent files are in `public/_headers`.

## Rules

- Images are public domain or CC0 only, credited with maker and Wikimedia Commons page. Never link or embed creators' videos, posts or galleries; cite research by name.
- UI copy is lowercase plain English with no em or en dashes.
- JavaScript only where a page needs it: search, browse filters, identify, prompt tabs, copy buttons, clock.
