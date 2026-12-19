// Contract checks on the built site: `pnpm check` after `pnpm build`.
// Every page: one h1, unique title and description, trailing-slash canonical, JSON-LD that parses, images with
// width, height and alt. Entry pages: a Markdown twin that exists. Everywhere: internal links resolve, outside
// links only go to Wikimedia Commons, Creative Commons or a listed design reference, and no em or en dashes.
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const root = process.argv[2] ?? "dist";
const SITE = "https://internetaesthetics.com";
const ALLOWED = new Set(["internetaesthetics.com", "commons.wikimedia.org", "creativecommons.org", "schema.org", "www.sitemaps.org", "www.google.com"]);
// design references may link to their own sites and Wayback captures
const inspiration = JSON.parse(await readFile(new URL("../src/data/inspiration.json", import.meta.url), "utf8"));
const entryPages = new Set(JSON.parse(await readFile(new URL("../src/data/aesthetics.json", import.meta.url), "utf8")).map((a) => `/aesthetics/${a.id}/index.html`));
for (const r of inspiration) ALLOWED.add(new URL(r.url).hostname);
for (const r of JSON.parse(await readFile(new URL("../src/data/refs.json", import.meta.url), "utf8"))) ALLOWED.add(new URL(r.source).hostname); // each image's source page
ALLOWED.add("web.archive.org");
ALLOWED.add("www.w3.org"); // xmlns in inline SVG, not a link
ALLOWED.add("a9.com"); // the OpenSearch xmlns in opensearch.xml, not a link
ALLOWED.add("github.com"); // the site's own repository and its sponsors page
ALLOWED.add("ankushkun.com"); // the maker's site, linked from /about/ and Organization founder
for (const h of ["ko-fi.com", "buymeacoffee.com"]) ALLOWED.add(h); // support links on the about page
ALLOWED.add("discord.gg"); // the community server, in the footer and on the about page
// one-click mcp installs on the agents page, and the skills schema named in the discovery index
for (const h of ["cursor.com", "vscode.dev", "schemas.agentskills.io"]) ALLOWED.add(h);
ALLOWED.add("challenges.cloudflare.com"); // the Turnstile script on /submit/
for (const h of ["registry.modelcontextprotocol.io", "glama.ai"]) ALLOWED.add(h); // where the MCP server is listed, on /mcp/
// the analytics proxy and dashboard named in the PostHog loader: endpoints, not links to anyone's content
const { POSTHOG_HOST, POSTHOG_UI } = await import("../src/lib/analytics.ts");
for (const u of [POSTHOG_HOST, POSTHOG_UI]) ALLOWED.add(new URL(u).hostname);
const { CLIENTS } = await import("../src/lib/agents.ts");
for (const c of CLIENTS) if (c.site) ALLOWED.add(new URL(c.site).hostname); // an app's own site, linked from its setup row
const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)])))).flat();
const exists = async (p) => stat(p).then(() => true, () => false);
const resolves = async (path) => {
  const clean = decodeURI(path.split(/[?#]/)[0]);
  if (clean.endsWith("/")) return exists(join(root, clean, "index.html"));
  if (await exists(join(root, clean))) return true;
  // a page's Markdown twin with no written .md is made by the Worker (worker/aeo.ts) from the page itself
  return clean.endsWith(".md") && exists(join(root, clean.replace(/\.md$/, ""), "index.html"));
};

const files = (await walk(root)).filter((f) => !f.includes("/_astro/"));
const titles = new Map(), descs = new Map();
for (const f of files) {
  const rel = "/" + relative(root, f);
  if (!/\.(html|md|txt|json|xml)$/.test(f)) continue;
  const raw = await readFile(f, "utf8");
  // inline scripts hold template strings that look like links; check the markup without them
  const text = f.endsWith(".html") ? raw.replace(/<script type="module">[\s\S]*?<\/script>/g, "") : raw;
  if (/[–—]/.test(text)) fail(rel, "contains an em or en dash");
  // a Wayback capture URL carries the original address inside its path; only the archive host counts
  const hosts = text.replace(/https:\/\/web\.archive\.org\/web\/[^"'\s)<>]*/g, "https://web.archive.org/");
  for (const [, url] of hosts.matchAll(/https?:\/\/([^/"'\s)<>]+)/g)) if (!ALLOWED.has(url)) fail(rel, `outside link to ${url}`);
  if (!f.endsWith(".html")) continue;
  for (const [tag] of text.matchAll(/<a\b[^>]*\shref="https?:\/\/[^"]*"[^>]*>/g))
    if (!tag.includes(`href="${SITE}`) && !/target="_blank"/.test(tag)) fail(rel, `outside link not opening in a new tab: ${tag.slice(0, 80)}`);

  const h1 = (text.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail(rel, `${h1} h1 elements`);
  const title = text.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = text.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) fail(rel, "no title");
  if (!desc) fail(rel, "no description");
  if (rel !== "/404.html") {
    if (titles.has(title)) fail(rel, `title also on ${titles.get(title)}`);
    if (descs.has(desc)) fail(rel, `description also on ${descs.get(desc)}`);
    titles.set(title, rel);
    descs.set(desc, rel);
  }
  if (desc && (desc.length < 70 || desc.length > 260)) fail(rel, `description is ${desc.length} characters`);
  const canon = text.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canon || !canon.startsWith(SITE) || !canon.endsWith("/")) fail(rel, `canonical ${canon}`);
  for (const [, json] of text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(json); } catch { fail(rel, "JSON-LD does not parse"); }
  }
  if (entryPages.has(rel)) {
    const md = text.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/)?.[1];
    if (!md || !(await exists(join(root, md)))) fail(rel, "no Markdown twin");
  }
  for (const [img] of text.matchAll(/<img\b[^>]*>/g)) {
    for (const attr of ["width", "height", "alt"]) if (!new RegExp(`\\s${attr}(=|\\s|>|/)`).test(img)) fail(rel, `img without ${attr}: ${img.slice(0, 80)}`);
  }
  // self-hosted fonts named by inline @font-face rules (kit pages) must exist
  for (const [, url] of text.matchAll(/url\((\/fonts\/[^)"']+)\)/g)) if (!(await resolves(url))) fail(rel, `missing font ${url}`);
  for (const [, href] of text.matchAll(/\shref="(\/[^"]*)"/g)) {
    if (href.startsWith("//")) continue;
    if (!(await resolves(href))) fail(rel, `broken link ${href}`);
    else if (!/\.[a-z0-9]+$/.test(href.split(/[?#]/)[0]) && !href.split(/[?#]/)[0].endsWith("/")) fail(rel, `link without trailing slash ${href}`);
  }
}
const pages = [...titles.keys()].length;
if (errors.length) {
  console.error(errors.slice(0, 60).join("\n"));
  console.error(`\n${errors.length} problems`);
  process.exit(1);
}
console.log(`ok: ${pages} pages and ${files.length} files checked`);
