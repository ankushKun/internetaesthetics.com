// POST /api/submit: the form on /submit/ files the same GitHub issue the issue forms do, so one bot reviews both.
// Turnstile keeps bots out; a hidden field catches the simple ones. Secrets: GITHUB_TOKEN (issues write on the repo)
// and TURNSTILE_SECRET. Without them the form answers 503 and points to the GitHub forms.
import { REPO, form, githubUrl, issueBody, problems, type FormType, type Values } from "../src/lib/submit.ts";
import type { Assets } from "./mcp.ts";
import { SITE_HOST } from "../src/lib/analytics.ts";

export type SubmitEnv = { ASSETS: Assets; GITHUB_TOKEN?: string; TURNSTILE_SECRET?: string };
type Fetch = typeof fetch;

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export const submit = async (req: Request, env: SubmitEnv, fetcher: Fetch = fetch): Promise<Response> => {
  if (req.method !== "POST") return reply(405, { error: "send the form with POST" });
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return reply(400, { error: "the form did not arrive as JSON" });
  }
  const f = form(String(data.type ?? ""));
  if (!f) return reply(400, { error: "unknown form" });
  const github = githubUrl(f.type as FormType);
  if (!env.GITHUB_TOKEN || !env.TURNSTILE_SECRET) return reply(503, { error: "the site form is not open yet; use GitHub", github });
  if (data.website) return reply(400, { error: "something went wrong" }); // hidden field, only bots fill it
  const values: Values = Object.fromEntries(f.fields.map((x) => [x.id, String(data[x.id] ?? "").trim()]));

  const index = await env.ASSETS.fetch(new Request("https://internetaesthetics.com/api/v1/aesthetics.json"));
  const looks = new Set<string>(((await index.json()) as { aesthetics: { id: string }[] }).aesthetics.map((a) => a.id));
  const wrong = problems(f, values, looks);
  if (wrong.length) return reply(422, { error: "some fields need a fix", problems: wrong });

  const check = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(data.token ?? ""), remoteip: req.headers.get("cf-connecting-ip") ?? "" }),
  });
  // a token only counts when Turnstile issued it for this site
  const verdict = (await check.json()) as { success?: boolean; hostname?: string };
  if (!verdict.success || verdict.hostname !== SITE_HOST) return reply(403, { error: "the spam check failed; reload the page and try again" });

  const res = await fetcher(`https://api.github.com/repos/${REPO}/issues`, {
    method: "POST",
    headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "internetaesthetics-submit", "content-type": "application/json" },
    body: JSON.stringify({ title: f.title(values), body: `_Sent from the form on internetaesthetics.com_\n\n${issueBody(f, values)}`, labels: ["submission", f.label] }),
  });
  if (!res.ok) return reply(502, { error: "GitHub did not take it; try again or use GitHub", github });
  const issue = (await res.json()) as { html_url: string; number: number };
  return reply(201, { url: issue.html_url, number: issue.number });
};
