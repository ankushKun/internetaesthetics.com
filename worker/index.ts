// The Worker: the static site from dist/, the MCP server at /mcp, and server-side analytics. Build files and fonts are
// served straight from the assets (run_worker_first in wrangler.jsonc); everything else passes through here so agent
// files, API calls, MCP calls and visits from crawlers and tools can be counted. Events go to PostHog after the
// response, only from the live domain.
import { handle } from "./mcp.ts";
import { submit, type SubmitEnv } from "./submit.ts";
import { stars } from "./stars.ts";
import { site, type AeoEnv } from "./aeo.ts";
import { sender as feedback, type FeedbackEnv } from "./feedback.ts";
import { context, kindOf, reported, sender } from "./analytics.ts";
import { SITE_HOST } from "../src/lib/analytics.ts";

type Env = SubmitEnv & AeoEnv & FeedbackEnv;
const MOVED: Record<string, string> = { "/pricing": "/about/#support", "/docs": "/agents/" };
type Ctx = { waitUntil(p: Promise<unknown>): void };

// a compare page lives at one order of its pair; asked for the other order, lead there
const swapped = async (url: URL, assets: Env["ASSETS"]) => {
  const m = url.pathname.match(/^\/compare\/([a-z0-9-]+)-vs-([a-z0-9-]+?)\/?$/);
  if (!m) return;
  const to = new URL(`/compare/${m[2]}-vs-${m[1]}/`, url);
  if ((await assets.fetch(to)).ok) return Response.redirect(to, 301);
};

export default {
  async fetch(req: Request, env: Env, ctx: Ctx) {
    const t0 = Date.now();
    const url = new URL(req.url);
    const { agent, distinctId, props } = await context(req);
    const out = sender(distinctId, props);
    // family pages moved from /families/{id}/ to /aesthetics/{id}/ on 2026-12-12
    if (url.pathname.startsWith("/families/")) return Response.redirect(new URL(url.pathname.replace(/^\/families\//, "/aesthetics/") + url.search, url), 301);
    // paths agents and audit tools try first: the site is free (its cost is in the support section), and its docs are for agents
    const moved = MOVED[url.pathname.replace(/\/$/, "")];
    if (moved) return Response.redirect(new URL(moved, url), 301);
    const mcp = url.pathname === "/mcp" || url.pathname === "/mcp/";
    let res = mcp ? await handle(req, env.ASSETS, out.track, feedback(env, req.headers.get("cf-connecting-ip") ?? "unknown")) : url.pathname.replace(/\/$/, "") === "/api/submit" ? await submit(req, env) : url.pathname === "/api/stars" ? await stars(env, (p) => ctx.waitUntil(p)) : await site(req, url, env, (p) => ctx.waitUntil(p));
    if (res.status === 404) res = (await swapped(url, env.ASSETS)) ?? res;
    const type = res.headers.get("content-type");
    const kind = kindOf(url.pathname, type);
    if (reported(kind, agent.kind))
      out.track("server_request", { kind, http_method: req.method, status: res.status, duration_ms: Date.now() - t0, content_type: type, content_length: Number(res.headers.get("content-length")) || null, redirected_to: res.headers.get("location") });
    if (url.hostname === SITE_HOST && out.size) ctx.waitUntil(out.flush());
    return res;
  },
};
