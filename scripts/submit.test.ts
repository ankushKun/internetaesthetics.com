// Submissions: the issue forms, the issue text both ways in write, the checks, and the Worker's /api/submit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { files } from "./forms.ts";
import { checklist, form, isRepost, issueBody, parseIssue, problems, sameLink } from "../src/lib/submit.ts";
import { submit } from "../worker/submit.ts";

const looks = new Set(["vaporwave", "frutiger-aero"]);
const ref = form("reference")!;
const ticks = ref.fields.find((x) => x.type === "checks")!.options!;
const good = { url: "https://example.com/work", look: "vaporwave", title: "Floral Shoppe", maker: "Macintosh Plus", year: "2011", kind: "album", look_for: "bust on pink", credit: "", checks: checklist(ticks, () => true) };

test("the committed issue forms are the ones scripts/forms.ts writes (run pnpm forms after editing submit.ts)", () => {
  for (const [name, text] of Object.entries(files())) assert.equal(readFileSync(new URL(`../.github/ISSUE_TEMPLATE/${name}`, import.meta.url), "utf8"), text, name);
});

test("an issue reads back into the values it was written from, empty fields included", () => {
  assert.deepEqual(parseIssue(ref, `_Sent from the form on internetaesthetics.com_\n\n${issueBody(ref, good)}`), good);
});

test("missing, malformed and unknown fields are named", () => {
  assert.deepEqual(problems(ref, good, looks), []);
  const bad = problems(ref, { ...good, url: "not a link", look: "nope", kind: "sculpture", maker: "" }, looks);
  assert.ok(bad.some((p) => p.startsWith("Link is not a web link")));
  assert.ok(bad.some((p) => p.startsWith('Style "nope"')));
  assert.ok(bad.some((p) => p.startsWith("Kind must be one of")));
  assert.ok(bad.includes("Made by is missing"));
});

test("every statement in the checklist has to be ticked, the way GitHub writes it", () => {
  const one = problems(ref, { ...good, checks: checklist(ticks, (o) => o !== ticks[1]) }, looks);
  assert.deepEqual(one, [`Please confirm: ${ticks[1]}`]);
  assert.deepEqual(problems(ref, { ...good, checks: good.checks.replace(/\[X\]/g, "[x]") }, looks), []);
  assert.equal(problems(ref, { ...good, checks: "" }, looks).length, 1);
});

test("a link matches the one in the collection through Wayback, www and slashes; reposts are spotted", () => {
  assert.equal(sameLink("https://web.archive.org/web/20160224023245/http://www.Example.com:80/a/"), sameLink("https://example.com/a"));
  assert.ok(isRepost("https://www.pinterest.co.uk/pin/1"));
  assert.ok(isRepost("https://old.reddit.com/r/x"));
  assert.ok(!isRepost("https://example.com"));
});

// the Worker: ASSETS serves the look index, fetch stands in for Turnstile and GitHub
const assets = { fetch: async () => Response.json({ aesthetics: [...looks].map((id) => ({ id })) }) };
const env = { ASSETS: assets, GITHUB_TOKEN: "t", TURNSTILE_SECRET: "s" };
const post = (body: unknown) => new Request("https://internetaesthetics.com/api/submit", { method: "POST", body: JSON.stringify(body) });
const fake = (human: boolean, hostname = "internetaesthetics.com") => {
  const seen: { url: string; init?: RequestInit }[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    seen.push({ url: String(url), init });
    if (String(url).includes("turnstile")) return Response.json({ success: human, hostname });
    return Response.json({ html_url: "https://github.com/x/y/issues/7", number: 7 }, { status: 201 });
  }) as typeof fetch;
  return { f, seen };
};

test("the site form files the same issue GitHub would, with labels", async () => {
  const { f, seen } = fake(true);
  const res = await submit(post({ type: "reference", ...good, token: "ok" }), env, f);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { url: "https://github.com/x/y/issues/7", number: 7 });
  const issue = JSON.parse(String(seen.find((s) => s.url.includes("api.github.com"))!.init!.body));
  assert.deepEqual(issue.labels, ["submission", "reference"]);
  assert.equal(issue.title, "Floral Shoppe (vaporwave)");
  assert.deepEqual(parseIssue(ref, issue.body), good);
});

test("the site form refuses bots, bad fields and missing setup, and points to GitHub when it is not set up", async () => {
  assert.equal((await submit(post({ type: "reference", ...good }), env, fake(false).f)).status, 403);
  assert.equal((await submit(post({ type: "reference", ...good }), env, fake(true, "elsewhere.example").f)).status, 403);
  assert.equal((await submit(post({ type: "reference", ...good, website: "spam" }), env, fake(true).f)).status, 400);
  const bad = await submit(post({ type: "reference", ...good, look: "nope" }), env, fake(true).f);
  assert.equal(bad.status, 422);
  assert.ok(((await bad.json()) as { problems: string[] }).problems.length);
  const closed = await submit(post({ type: "image" }), { ASSETS: assets }, fake(true).f);
  assert.equal(closed.status, 503);
  assert.match(((await closed.json()) as { github: string }).github, /issues\/new\?template=image\.yml/);
});
