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
  "/llms.txt": ["# Internet Aesthetics", "text/plain; charset=utf-8"],
};
const ASSETS = {
  fetch: async (r: Request | URL | string) => {
    const p = new URL(r instanceof Request ? r.url : r).pathname;
    if (files[p]) return new Response(files[p][0], { headers: { "content-type": files[p][1] } });
    if (files[p + "/"]) return new Response(null, { status: 307, headers: { location: p + "/" } });
    return new Response("not found", { status: 404, headers: { "content-type": "text/html" } });
  },
};
const get = (path: string, accept = "text/html") => worker.fetch(new Request(`https://internetaesthetics.com${path}`, { headers: { accept } }), { ASSETS } as never, { waitUntil() {} });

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

test("an agent that prefers Markdown gets llms.txt for the home page", async () => {
  assert.equal(await (await get("/", "text/markdown")).text(), "# Internet Aesthetics");
});

test("browsers still get HTML, and a page without a twin is unchanged", async () => {
  assert.equal(await (await get("/aesthetics/vaporwave/", "text/html,application/xhtml+xml,*/*;q=0.8")).text(), "<h1>vaporwave</h1>");
  assert.equal(await (await get("/aesthetics/dark-and-gothic/", "text/markdown")).text(), "<h1>dark and gothic</h1>");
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
