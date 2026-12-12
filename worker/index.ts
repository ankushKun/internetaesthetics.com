// The Worker: the static site from dist/, the MCP server at /mcp, and server-side analytics. Build files and fonts are
// served straight from the assets (run_worker_first in wrangler.jsonc); everything else passes through here so agent
// files, API calls, MCP calls and visits from crawlers and tools can be counted. Events go to PostHog after the
// response, only from the live domain.
import { handle } from "./mcp.ts";
import { submit, type SubmitEnv } from "./submit.ts";
import { stars } from "./stars.ts";
import { context, kindOf, reported, sender } from "./analytics.ts";
import { SITE_HOST } from "../src/lib/analytics.ts";

type Env = SubmitEnv;
type Ctx = { waitUntil(p: Promise<unknown>): void };

// how much an Accept header wants a type: its q value, 0 when it is not named
const want = (accept: string, type: string) => {
  for (const part of accept.split(",")) {
    const [t, ...params] = part.split(";").map((s) => s.trim());
    if (t === type) return Number(params.find((p) => p.startsWith("q="))?.slice(2) ?? 1);
  }
  return 0;
};
// the Markdown version of a page: llms.txt for the home page, {id}.md for a style (families have none, so it is looked up)
const twinOf = (path: string) => (path === "/" ? "/llms.txt" : /^\/aesthetics\/[a-z0-9-]+\/$/.test(path) ? path.replace(/\/$/, ".md") : null);

// the static site, for search engines and agents: an agent that prefers Markdown gets it, a missing slash redirects
// permanently (html_handling's own redirect is temporary), and a style's .md names its page as canonical
const site = async (req: Request, url: URL, env: Env) => {
  const twin = twinOf(url.pathname), accept = req.headers.get("accept") ?? "";
  if (twin && want(accept, "text/markdown") > 0 && want(accept, "text/markdown") >= want(accept, "text/html")) {
    const md = await env.ASSETS.fetch(new URL(twin, url));
    if (md.ok) {
      const res = new Response(md.body, md);
      res.headers.set("vary", "accept");
      return res;
    }
  }
  const res = await env.ASSETS.fetch(req);
  const to = res.status === 307 && res.headers.get("location");
  if (to) return Response.redirect(new URL(to, url), 301);
  const style = /^\/aesthetics\/([a-z0-9-]+)\.md$/.exec(url.pathname)?.[1];
  if (!res.ok || !(style || twin)) return res;
  const out = new Response(res.body, res);
  if (style) out.headers.set("link", `<${url.origin}/aesthetics/${style}/>; rel="canonical"`);
  else out.headers.append("vary", "accept");
  return out;
};

export default {
  async fetch(req: Request, env: Env, ctx: Ctx) {
    const t0 = Date.now();
    const url = new URL(req.url);
    const { agent, distinctId, props } = await context(req);
    const out = sender(distinctId, props);
    // family pages moved from /families/{id}/ to /aesthetics/{id}/ on 2026-12-12
    if (url.pathname.startsWith("/families/")) return Response.redirect(new URL(url.pathname.replace(/^\/families\//, "/aesthetics/") + url.search, url), 301);
    const mcp = url.pathname === "/mcp" || url.pathname === "/mcp/";
    const res = mcp ? await handle(req, env.ASSETS, out.track) : url.pathname.replace(/\/$/, "") === "/api/submit" ? await submit(req, env) : url.pathname === "/api/stars" ? await stars(env, (p) => ctx.waitUntil(p)) : await site(req, url, env);
    const type = res.headers.get("content-type");
    const kind = kindOf(url.pathname, type);
    if (reported(kind, agent.kind))
      out.track("server_request", { kind, http_method: req.method, status: res.status, duration_ms: Date.now() - t0, content_type: type, content_length: Number(res.headers.get("content-length")) || null, redirected_to: res.headers.get("location") });
    if (url.hostname === SITE_HOST && out.size) ctx.waitUntil(out.flush());
    return res;
  },
};
