// Pages for people and agents, per the AEO Spec v1.0 (dualmark.dev/docs/spec): every page has a Markdown twin at
// <page>.md (/ is /index.md); a style's twin is its own written .md, any other page is its HTML converted by Workers AI
// (the converter behind Cloudflare's Markdown for Agents), cached per version of the page. The page URL answers in
// Markdown when the Accept header prefers it, or when a known AI agent did not ask for HTML by name; an Accept header
// that takes neither gets 406. HTML pages point at their twin with a Link header.

type Assets = { fetch(req: Request | URL | string): Promise<Response> };
type Converter = { toMarkdown(files: { name: string; blob: Blob }[]): Promise<{ data?: string }[]> };
export type AeoEnv = { ASSETS: Assets; AI?: Converter };

export const AEO_VERSION = "1.0";
// the AI agent registry from the spec (dualmark.dev/docs/spec/ai-bot-detection); search engines like Googlebot are not in it
const AI_AGENT =
  /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Anthropic-ai|Claude-Web|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User|Google-Extended|Applebot-Extended|cohere-ai|CCBot|Bytespider|DeepSeekBot|Amazonbot|YouBot|Diffbot|ImagesiftBot|Omgilibot|DuckAssistBot|meta-externalagent|meta-externalfetcher/i;

export const twinOf = (page: string) => (page === "/" ? "/index.md" : page.replace(/\/$/, ".md"));
const pageOf = (md: string) => (md === "/index.md" ? "/" : md.replace(/\.md$/, "/"));

/** html, markdown, or null for 406. Wildcards count; ties go to HTML; an AI agent gets Markdown unless it names text/html. */
export const negotiate = (accept: string, ua: string): "html" | "markdown" | null => {
  const agent = AI_AGENT.test(ua);
  if (!accept.trim()) return agent ? "markdown" : "html";
  const ranges = accept.split(",").map((part) => {
    const [type, ...params] = part.split(";").map((s) => s.trim().toLowerCase());
    const q = params.find((p) => p.startsWith("q="));
    return { type, q: q ? Number(q.slice(2)) || 0 : 1 };
  });
  const want = (t: string) => Math.max(0, ...ranges.filter((r) => r.type === t || r.type === "text/*" || r.type === "*/*").map((r) => r.q));
  const html = want("text/html"), md = want("text/markdown");
  if (html <= 0 && md <= 0) return null;
  if (agent && md > 0 && !ranges.some((r) => r.type === "text/html" && r.q > 0)) return "markdown";
  return md > html ? "markdown" : "html";
};

const VARY = "Accept, User-Agent";

// twin: the reply is at a .md URL, a duplicate of the page, so it says noindex; Markdown answered at the page's own URL
// is the page itself and must not (AI search crawlers that get Markdown by default would otherwise drop the page)
const markdownResponse = (body: string, canonical: string | null, twin: boolean) => {
  const headers = new Headers({
    "content-type": "text/markdown; charset=utf-8",
    "x-markdown-tokens": String(Math.max(1, Math.ceil(body.length / 4))),
    "x-aeo-version": AEO_VERSION,
    "x-content-type-options": "nosniff",
    "cache-control": "public, max-age=0, must-revalidate",
    vary: VARY,
  });
  if (twin) headers.set("x-robots-tag", "noindex");
  if (canonical) headers.set("link", `<${canonical}>; rel="canonical"`);
  return new Response(body, { headers });
};

const cacheOf = () => (typeof caches === "undefined" ? null : (caches as unknown as { default: Cache }).default);

/** The Markdown twin of an HTML page, or null when the page does not exist. */
const twin = async (page: string, url: URL, env: AeoEnv, waitUntil: (p: Promise<unknown>) => void, atTwinUrl: boolean) => {
  const canonical = url.origin + page;
  const own = await env.ASSETS.fetch(new URL(twinOf(page), url));
  if (own.ok) return markdownResponse(await own.text(), canonical, atTwinUrl);
  const html = await env.ASSETS.fetch(new URL(page, url));
  if (!html.ok || !(html.headers.get("content-type") ?? "").includes("text/html") || !env.AI) return null;
  // a converted page is cached under its HTML's ETag, so a deploy that changes the page converts it again
  const key = `${url.origin}/__twin${page}?v=${encodeURIComponent(html.headers.get("etag") ?? "")}`;
  const cache = cacheOf();
  const hit = await cache?.match(key);
  if (hit) return markdownResponse(await hit.text(), canonical, atTwinUrl);
  const [doc] = await env.AI.toMarkdown([{ name: "page.html", blob: new Blob([await html.text()], { type: "text/html" }) }]);
  if (!doc?.data?.trim()) return null;
  if (cache) waitUntil(cache.put(key, new Response(doc.data, { headers: { "cache-control": "public, max-age=604800" } })));
  return markdownResponse(doc.data, canonical, atTwinUrl);
};

/** The static site with Markdown twins, negotiation, permanent slash redirects and twin links. */
export const site = async (req: Request, url: URL, env: AeoEnv, waitUntil: (p: Promise<unknown>) => void) => {
  const path = url.pathname;
  if (path.endsWith(".md")) {
    const file = await env.ASSETS.fetch(req);
    // a written .md: a style's twin (canonical: its page), the home twin, or an agent file such as DESIGN.md
    if (file.ok) return markdownResponse(await file.text(), path === "/index.md" || /^\/aesthetics\/[a-z0-9-]+\.md$/.test(path) ? url.origin + pageOf(path) : null, true);
    if (file.status !== 404) return file;
    return (await twin(pageOf(path), url, env, waitUntil, true)) ?? file;
  }
  if (path.endsWith("/")) {
    const as = negotiate(req.headers.get("accept") ?? "", req.headers.get("user-agent") ?? "");
    if (!as) return new Response("Not Acceptable\n\nSupported types: text/html, text/markdown\n", { status: 406, headers: { "content-type": "text/plain; charset=utf-8", vary: VARY } });
    if (as === "markdown") {
      const md = await twin(path, url, env, waitUntil, false);
      if (md) return md;
    }
  }
  const res = await env.ASSETS.fetch(req);
  // html_handling adds a missing slash with a temporary redirect; a permanent one passes ranking to the page
  const to = res.status === 307 && res.headers.get("location");
  if (to) return Response.redirect(new URL(to, url), 301);
  if (!path.endsWith("/") || !res.ok || !(res.headers.get("content-type") ?? "").includes("text/html")) return res;
  const out = new Response(res.body, res);
  out.headers.set("link", `<${twinOf(path)}>; rel="alternate"; type="text/markdown"`);
  out.headers.set("vary", VARY);
  return out;
};
