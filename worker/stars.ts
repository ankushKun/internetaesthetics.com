// The repository's star count, live: read from GitHub at most once a minute per Cloudflare data centre and kept by
// browsers for a minute, so the menu bar shows new stars without a redeploy. The page ships the build's count and
// swaps this one in; when GitHub fails it answers 502 and the page keeps its own.
import { REPO } from "../src/lib/submit.ts";

const KEY = "https://internetaesthetics.com/api/stars";
// built fresh every time: Cloudflare rewrites a cached response's max-age to the zone's browser TTL (4 hours)
const reply = (stars: number) => Response.json({ stars }, { headers: { "cache-control": "public, max-age=60" } });

export const stars = async (env: { GITHUB_TOKEN?: string }, waitUntil: (p: Promise<unknown>) => void) => {
  const cache = typeof caches === "undefined" ? null : (caches as unknown as { default: Cache }).default;
  const hit = await cache?.match(KEY);
  if (hit) return reply(((await hit.json()) as { stars: number }).stars);
  const gh = await fetch(`https://api.github.com/repos/${REPO}`, {
    headers: { accept: "application/vnd.github+json", "user-agent": "internetaesthetics.com", ...(env.GITHUB_TOKEN ? { authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}) },
  }).catch(() => null);
  const count = gh?.ok ? ((await gh.json()) as { stargazers_count?: unknown }).stargazers_count : undefined;
  if (typeof count !== "number") return Response.json({ error: "GitHub did not answer" }, { status: 502, headers: { "cache-control": "no-store" } });
  const res = reply(count);
  if (cache) waitUntil(cache.put(KEY, res.clone()));
  return res;
};
