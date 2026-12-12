// What the Worker reports to PostHog, and who it says asked. Run: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { agentOf, browserId, kindOf, reported } from "../worker/analytics.ts";
import { POSTHOG_KEY, pageType } from "../src/lib/analytics.ts";
import worker from "../worker/index.ts";

const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";

test("names AI crawlers, search bots, link previews and command line tools", () => {
  assert.deepEqual(agentOf("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)"), { name: "GPTBot", kind: "ai" });
  assert.deepEqual(agentOf("Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)"), { name: "ClaudeBot", kind: "ai" });
  assert.deepEqual(agentOf("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), { name: "Googlebot", kind: "search" });
  assert.deepEqual(agentOf("Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)"), { name: "Slackbot", kind: "preview" });
  assert.deepEqual(agentOf("curl/8.7.1"), { name: "curl", kind: "tool" });
  assert.deepEqual(agentOf("python-httpx/0.27.0"), { name: "python-httpx", kind: "tool" });
  assert.deepEqual(agentOf("claude-code/2.1.0"), { name: "claude-code", kind: "tool" });
  assert.deepEqual(agentOf(""), { name: "none", kind: "tool" });
  assert.deepEqual(agentOf(CHROME), { name: "browser", kind: "browser" });
});

test("sorts requests by what was asked for", () => {
  assert.equal(kindOf("/mcp", "application/json"), "mcp");
  assert.equal(kindOf("/api/v1/aesthetics/vaporwave.json", "application/json"), "api");
  assert.equal(kindOf("/aesthetics/vaporwave.md", "text/markdown"), "markdown");
  assert.equal(kindOf("/llms-full.txt", "text/plain"), "llms_txt");
  assert.equal(kindOf("/search.json", "application/json"), "search_index");
  assert.equal(kindOf("/aesthetics/vaporwave/", "text/html; charset=utf-8"), "page");
  assert.equal(kindOf("/og.jpg", "image/jpeg"), "asset");
});

test("agent files, the api and mcp are always reported; pages and assets only when no browser asked", () => {
  assert.equal(reported("page", "browser"), false);
  assert.equal(reported("asset", "browser"), false);
  assert.equal(reported("page", "ai"), true);
  assert.equal(reported("asset", "preview"), true);
  for (const k of ["api", "markdown", "llms_txt", "search_index", "sitemap", "robots", "mcp"] as const) assert.equal(reported(k, "browser"), true);
});

test("a browser's posthog cookie ties its server requests to the same person", () => {
  const cookie = `theme=dark; ph_${POSTHOG_KEY}_posthog=${encodeURIComponent(JSON.stringify({ distinct_id: "0198-abc", $sesid: [1, "x", 1] }))}; other=1`;
  assert.equal(browserId(cookie), "0198-abc");
  assert.equal(browserId("theme=dark"), null);
  assert.equal(browserId(`ph_${POSTHOG_KEY}_posthog=%7Bnot-json`), null);
});

test("every page has a type for analytics", () => {
  assert.equal(pageType("/"), "home");
  assert.equal(pageType("/aesthetics/"), "browse");
  assert.equal(pageType("/aesthetics/timeline/"), "timeline");
  assert.equal(pageType("/aesthetics/vaporwave/"), "aesthetic");
  assert.equal(pageType("/aesthetics/dark-and-gothic/"), "family");
  assert.equal(pageType("/compare/"), "compare_index");
  assert.equal(pageType("/compare/vaporwave-vs-miami-vice/"), "compare");
  assert.equal(pageType("/404/"), "not_found");
});

test("old family URLs redirect to their page under /aesthetics/", async () => {
  const assets = { fetch: () => Promise.reject(new Error("the redirect should not reach the assets")) };
  const res = await worker.fetch(new Request("https://internetaesthetics.com/families/dark-and-gothic/?ref=x"), { ASSETS: assets } as never, { waitUntil() {} });
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://internetaesthetics.com/aesthetics/dark-and-gothic/?ref=x");
});
