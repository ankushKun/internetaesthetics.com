// How the Worker answers search engines and agents: permanent slash redirects, Markdown on request, canonical twins.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.ts";

// a stand-in for the static assets: the files it holds, and the slash redirect html_handling makes
const files: Record<string, [string, string]> = {
  "/aesthetics/vaporwave/": ["<h1>vaporwave</h1>", "text/html"],
  "/aesthetics/vaporwave.md": ["# Vaporwave", "text/markdown"],
  "/aesthetics/dark-and-gothic/": ["<h1>dark and gothic</h1>", "text/html"],
  "/": ["<h1>internet aesthetics</h1>", "text/html"],
  "/index.md": ["# Internet Aesthetics", "text/markdown"],
  "/compare/synthwave-vs-vaporwave/": ["<h1>synthwave vs vaporwave</h1>", "text/html"],
};
const ASSETS = {
  fetch: async (r: Request | URL | string) => {
    const p = new URL(r instanceof Request ? r.url : r).pathname;
    if (files[p]) return new Response(files[p][0], { headers: { "content-type": files[p][1] } });
    if (files[p + "/"]) return new Response(null, { status: 307, headers: { location: p + "/" } });
    return new Response("not found", { status: 404, headers: { "content-type": "text/html" } });
  },
};
// Workers AI's converter, standing in: a page with no written twin comes back as its HTML in a Markdown fence
const AI = { toMarkdown: async (files: { blob: Blob }[]) => [{ data: `converted: ${await files[0].blob.text()}` }] };
const get = (path: string, accept = "text/html", ua = "Mozilla/5.0") =>
  worker.fetch(new Request(`https://internetaesthetics.com${path}`, { headers: { accept, "user-agent": ua } }), { ASSETS, AI } as never, { waitUntil() {} });

test("a page asked for without its trailing slash redirects there permanently", async () => {
  const res = await get("/aesthetics/vaporwave");
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://internetaesthetics.com/aesthetics/vaporwave/");
});

test("an agent that prefers Markdown gets a style page's Markdown twin", async () => {
  const res = await get("/aesthetics/vaporwave/", "text/markdown, text/html;q=0.8");
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "# Vaporwave");
  assert.match(res.headers.get("vary") ?? "", /accept/i);
});

test("the home page's twin is /index.md, by URL or by asking for Markdown", async () => {
  assert.equal(await (await get("/", "text/markdown")).text(), "# Internet Aesthetics");
  assert.equal(await (await get("/index.md", "*/*")).text(), "# Internet Aesthetics");
});

test("a page with no written twin is converted, at its .md URL and by negotiation", async () => {
  assert.equal(await (await get("/aesthetics/dark-and-gothic.md", "*/*")).text(), "converted: <h1>dark and gothic</h1>");
  assert.equal(await (await get("/aesthetics/dark-and-gothic/", "text/markdown")).text(), "converted: <h1>dark and gothic</h1>");
});

test("every Markdown answer carries the AEO headers", async () => {
  for (const res of [await get("/aesthetics/vaporwave.md", "*/*"), await get("/aesthetics/dark-and-gothic.md", "*/*")]) {
    assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
    assert.ok(Number(res.headers.get("x-markdown-tokens")) >= 1);
    assert.match(res.headers.get("x-robots-tag") ?? "", /noindex/);
    assert.match(res.headers.get("vary") ?? "", /accept/i);
    assert.equal(res.headers.get("x-aeo-version"), "1.0");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  }
});

test("browsers get HTML that points at its twin", async () => {
  const res = await get("/aesthetics/dark-and-gothic/", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8");
  assert.equal(await res.text(), "<h1>dark and gothic</h1>");
  assert.equal(res.headers.get("link"), '</aesthetics/dark-and-gothic.md>; rel="alternate"; type="text/markdown"');
  assert.match(res.headers.get("vary") ?? "", /accept/i);
});

test("a known AI agent gets Markdown by default, but HTML when it names it", async () => {
  const gpt = "Mozilla/5.0 (compatible; GPTBot/1.0; +https://openai.com/gptbot)";
  assert.equal(await (await get("/aesthetics/vaporwave/", "*/*", gpt)).text(), "# Vaporwave");
  assert.equal(await (await get("/aesthetics/vaporwave/", "text/html", gpt)).text(), "<h1>vaporwave</h1>");
  assert.equal(await (await get("/aesthetics/vaporwave/", "*/*", "Mozilla/5.0 (compatible; Googlebot/2.1)")).text(), "<h1>vaporwave</h1>");
});

test("an Accept header that takes neither HTML nor Markdown gets 406", async () => {
  const res = await get("/aesthetics/vaporwave/", "image/png");
  assert.equal(res.status, 406);
  assert.match(res.headers.get("vary") ?? "", /accept/i);
});

test("a Markdown twin names its HTML page as canonical", async () => {
  const res = await get("/aesthetics/vaporwave.md", "*/*");
  assert.equal(res.headers.get("link"), '<https://internetaesthetics.com/aesthetics/vaporwave/>; rel="canonical"');
});

// GitHub is the one outside call; stand it in for the star tests and put the real fetch back after
const withGitHub = async (answer: () => Response, run: (calls: Request[]) => Promise<void>) => {
  const real = globalThis.fetch, calls: Request[] = [];
  globalThis.fetch = (async (r: Request | string, init?: RequestInit) => {
    const req = new Request(r, init);
    if (new URL(req.url).hostname !== "api.github.com") return real(r, init);
    calls.push(req);
    return answer();
  }) as typeof fetch;
  try { await run(calls); } finally { globalThis.fetch = real; }
};
const starsFrom = (env: Record<string, unknown> = {}) => worker.fetch(new Request("https://internetaesthetics.com/api/stars"), { ASSETS, ...env } as never, { waitUntil() {} });

test("the live star count comes from GitHub with the token, cached for a minute", async () => {
  await withGitHub(() => Response.json({ stargazers_count: 42 }), async (calls) => {
    const res = await starsFrom({ GITHUB_TOKEN: "t" });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { stars: 42 });
    assert.match(res.headers.get("cache-control") ?? "", /max-age=60/);
    assert.equal(calls[0].headers.get("authorization"), "Bearer t");
  });
});

test("when GitHub fails, the star count says so and is not cached", async () => {
  await withGitHub(() => new Response("rate limited", { status: 403 }), async () => {
    const res = await starsFrom();
    assert.equal(res.status, 502);
    assert.equal(res.headers.get("cache-control"), "no-store");
  });
});

test("a count from the edge cache still reaches browsers with a one-minute lifetime", async () => {
  // Cloudflare rewrites cached responses to the zone's browser TTL (4 hours here); the count must not inherit it
  const cached = Response.json({ stars: 7 }, { headers: { "cache-control": "public, max-age=14400" } });
  const real = (globalThis as { caches?: unknown }).caches;
  (globalThis as { caches?: unknown }).caches = { default: { match: async () => cached.clone(), put: async () => {} } };
  try {
    const res = await starsFrom();
    assert.deepEqual(await res.json(), { stars: 7 });
    assert.equal(res.headers.get("cache-control"), "public, max-age=60");
  } finally {
    (globalThis as { caches?: unknown }).caches = real;
  }
});

test("Markdown answered at a page's own URL never tells search crawlers to drop the page", async () => {
  // only the .md twin is a duplicate to keep out of indexes; the page URL is the page, whatever its format
  const bots = ["Mozilla/5.0 (compatible; OAI-SearchBot/1.0)", "Mozilla/5.0 (compatible; PerplexityBot/1.0)", "Mozilla/5.0 (compatible; Claude-SearchBot/1.0)"];
  for (const ua of bots) {
    const res = await get("/aesthetics/vaporwave/", "*/*", ua);
    assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
    assert.equal(res.headers.get("x-robots-tag"), null);
  }
  assert.equal((await get("/aesthetics/dark-and-gothic/", "text/markdown")).headers.get("x-robots-tag"), null);
  assert.match((await get("/aesthetics/vaporwave.md", "*/*")).headers.get("x-robots-tag") ?? "", /noindex/);
});

test("/pricing and /docs, where agents look first, lead to the cost and the agent docs", async () => {
  for (const [from, to] of [["/pricing", "/about/#support"], ["/docs/", "/agents/"]]) {
    const res = await get(from);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), `https://internetaesthetics.com${to}`);
  }
});

test("a compare page asked for in the other order leads to the one that exists", async () => {
  for (const path of ["/compare/vaporwave-vs-synthwave/", "/compare/vaporwave-vs-synthwave"]) {
    const res = await get(path);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), "https://internetaesthetics.com/compare/synthwave-vs-vaporwave/");
  }
  assert.equal((await get("/compare/vaporwave-vs-cottagecore/")).status, 404);
});
