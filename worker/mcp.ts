// The remote MCP server: stateless Streamable HTTP, JSON replies, read-only tools over the site's own built JSON,
// and send_feedback, the one tool that writes: it passes an agent's note to the people who run the site (worker/feedback.ts).
// No keys and no sessions; every request stands alone, like the API it reads.
import { index, norm, rank } from "../src/scripts/find.ts";
import type { Track } from "./analytics.ts";

export type Assets = { fetch(input: Request | string): Promise<Response> };
type Json = Record<string, any>;
type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Json };
/** An agent's note for the people who run the site, already checked; the Worker delivers it (worker/feedback.ts). */
export type Feedback = { message: string; kind: string; tool: string | null; aesthetic: string | null; client: string | null };
export type Send = (f: Feedback) => Promise<"sent" | "limited" | "off" | "failed">;
const KINDS = ["bug", "wrong_info", "missing_style", "idea", "other"];

const ORIGIN = "https://internetaesthetics.com";
// 2026-07-28 drops initialize: each request carries its version and client in _meta, and server/discover says what we speak
const STATELESS = "2026-07-28";
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
export const VERSIONS = [STATELESS, ...LEGACY];
const META = { version: "io.modelcontextprotocol/protocolVersion", client: "io.modelcontextprotocol/clientInfo", server: "io.modelcontextprotocol/serverInfo" };
const CAPS = { tools: { listChanged: false }, resources: {}, extensions: { "io.modelcontextprotocol/skills": {} } };
const INFO = { name: "internet-aesthetics", title: "Internet Aesthetics", version: "1.1.0", websiteUrl: `${ORIGIN}/`, icons: [{ src: `${ORIGIN}/icon-512.png`, mimeType: "image/png", sizes: ["512x512"] }] };
const INSTRUCTIONS =
  "Visual styles from the web and print that the internet has names for (Frutiger Aero, vaporwave, liminal space and over 160 more), with the rules and real references to build in them. To design in a style, start with get_moodboard and a plain brief: " +
  "it returns the style, its rules and pictures of real work in it. get_references shows more: websites, products, print and images. " +
  "Before designing anything in a named style, search for it, then get the entry: use its palette and type, include its markers and motifs, " +
  "and stay away from everything under avoid. Study the references for material, type and layout, then make your own design rather than copying one. " +
  "Images in entries must keep their maker, licence and source when you show them. " +
  "If a tool fails or returns something wrong, a style is missing, an entry looks off, or something could work better, tell us with send_feedback: " +
  "a short note on what you tried, what you got and what you expected, without personal details about your user.";
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, OPTIONS",
  "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-session-id, last-event-id",
  "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
  "access-control-max-age": "86400",
};

class ToolError extends Error {}
class Missing extends Error {}

// the built files, read once per isolate
const cache = new Map<string, Promise<any>>();
const base64 = (buf: ArrayBuffer) => {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const file = (assets: Assets, path: string, as: "json" | "text" | "base64" = "json") => {
  const key = `${as}:${path}`;
  if (!cache.has(key))
    cache.set(
      key,
      assets.fetch(new Request(ORIGIN + path)).then((r) => {
        if (!r.ok) {
          cache.delete(key);
          throw new Missing(path);
        }
        return as === "json" ? r.json() : as === "text" ? r.text() : r.arrayBuffer().then(base64);
      }),
    );
  return cache.get(key)!;
};
const looks = (assets: Assets) => file(assets, "/api/v1/aesthetics.json").then((d) => d.aesthetics as Json[]);
let searchIndex: Promise<ReturnType<typeof index>> | null = null;
const searchable = (assets: Assets) =>
  (searchIndex ??= file(assets, "/search.json").then((d: Json[]) => index(d.map((x) => ({ kind: "look", id: x.i, name: x.n, href: `${ORIGIN}/aesthetics/${x.i}/`, sub: x.e, aliases: x.a ?? [], words: x.t, more: x.s, p: x.p })))).catch((e) => {
    searchIndex = null;
    throw e;
  }));

// a looser search for briefs ("dark moody serif for a whisky distillery"): any word counts, rarer words count more,
// and a word matches the start of a longer one (gloss finds glossy). The strict search above runs first.
const STOP = new Set("a an and the for of in on with to my our your app site page website landing design ui style vibe look looks aesthetic like that this some make build want something feel kind".split(" "));
const words = (s: string) => norm(s).split(" ").filter((w) => w.length > 1 && !STOP.has(w));
// plurals count as the word: library finds libraries, box finds boxes
const one = (w: string) => (w.length > 4 ? w.replace(/ies$/, "y").replace(/e?s$/, "") : w);
const hit = (w: string, doc: string[]) => doc.some((d) => d === w || one(d) === one(w) || (w.length >= 4 && d.startsWith(w)) || (d.length >= 4 && w.startsWith(d)));
export const loose = <T>(items: T[], text: (x: T) => [strong: string, weak: string], q: string) => {
  const qs = [...new Set(words(q))];
  const docs = items.map((x) => text(x).map(words));
  const idf = qs.map((w) => Math.log(1 + items.length / (1 + docs.filter(([s, k]) => hit(w, s) || hit(w, k)).length)));
  // a word in the name or the main text counts three times; items come most popular first, which breaks near ties
  return items
    .map((item, i) => ({ item, score: qs.reduce((t, w, j) => t + idf[j] * (hit(w, docs[i][0]) ? 3 : hit(w, docs[i][1]) ? 1 : 0), 0) * (1.6 - (0.6 * i) / items.length) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
};
const lookText = (x: Json): [string, string] => [`${x.n} ${(x.a ?? []).join(" ")}`, `${x.t} ${x.s ?? ""}`];
/** Ids for a query: the strict, typo-tolerant search when it finds anything, else the loose one. */
const findLooks = async (assets: Assets, q: string) => {
  const strict = rank(await searchable(assets), q);
  if (strict.length) return strict.map((h) => ({ id: h.item.id, alias: h.alias }));
  const all: Json[] = await file(assets, "/search.json");
  return loose(all, lookText, q).map((h) => ({ id: h.item.i as string, alias: undefined }));
};

// arguments
const str = (a: Json, k: string, required = true) => {
  const v = a[k];
  if (v === undefined && !required) return undefined;
  if (typeof v !== "string" || !v.trim()) throw new ToolError(`${k} must be a non-empty string`);
  return v.trim();
};
const int = (a: Json, k: string, def: number, min: number, max: number) => {
  const v = a[k] ?? def;
  if (!Number.isInteger(v)) throw new ToolError(`${k} must be a whole number`);
  return Math.min(max, Math.max(min, v));
};
const slug = (a: Json, k: string) => {
  const v = str(a, k)!.toLowerCase();
  if (!/^[a-z0-9-]+$/.test(v)) throw new ToolError(`${k} must be an aesthetic id like "frutiger-aero"; search_aesthetics finds ids`);
  return v;
};

const entry = async (assets: Assets, id: string): Promise<Json> => {
  try {
    return await file(assets, `/api/v1/aesthetics/${id}.json`);
  } catch (e) {
    if (!(e instanceof Missing)) throw e;
    const near = rank(await searchable(assets), id.replace(/-/g, " ")).slice(0, 3);
    throw new ToolError(`No aesthetic has the id "${id}".${near.length ? ` Did you mean ${near.map((h) => `${h.item.id} (${h.item.name})`).join(", ")}?` : " search_aesthetics finds ids."}`);
  }
};

// redmean colour distance, as the identify page uses
type RGB = [number, number, number];
const rgb = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const dist = (a: RGB, b: RGB) => {
  const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
};
const hex = (v: unknown) => {
  const s = typeof v === "string" ? v.trim().replace(/^#?/, "#").toLowerCase() : "";
  if (/^#[0-9a-f]{3}$/.test(s)) return "#" + [...s.slice(1)].map((c) => c + c).join("");
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  throw new ToolError(`colors must be hex values like "#ff71ce"; got ${JSON.stringify(v)}`);
};

const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
export const TOOLS = [
  {
    name: "search_aesthetics",
    title: "Search aesthetics",
    description: "Find styles by name, alias, colour, era or motif, such as \"y2k\", \"90s\", \"glossy chrome\" or \"web 2.0\"; typos are fine. Returns each match's id, name, era, palette and page. Pass the id to get_aesthetic, get_references, get_prompt or compare_aesthetics.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: 'A style name, alias, colour, era or motif, such as "frutiger aero", "1980s" or "neon pink"' }, limit: { type: "integer", minimum: 1, maximum: 25, default: 8, description: "How many matches to return, 1 to 25" } }, required: ["query"] },
    annotations: { title: "Search aesthetics", ...ro },
  },
  {
    name: "get_aesthetic",
    title: "Get an aesthetic",
    description: "One style in full: what it is and where it came from, its markers, motifs, palette as hex, typefaces, lighting, what to avoid, related styles, credited references, images, prompts and sources. Read it before designing in a style.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: 'The style\'s id from search_aesthetics or list_aesthetics, such as "frutiger-aero"' }, format: { type: "string", enum: ["json", "markdown", "design"], default: "json", description: "json for structured data, markdown for the readable entry, or design for a DESIGN.md: tokens in YAML plus do's and don'ts" } }, required: ["id"] },
    annotations: { title: "Get an aesthetic", ...ro },
  },
  {
    name: "list_aesthetics",
    title: "List aesthetics",
    description: "Every style in short form (id, name, family, era), most popular first. Filter by family, by the decade a style started, or both. With a name or a word in hand, use search_aesthetics instead.",
    inputSchema: { type: "object", properties: { family: { type: "string", description: 'Only styles in this family, by its id from list_families, such as "early-internet-and-y2k"' }, decade: { type: "integer", description: "Only styles that started in this decade, given as its first year, such as 1990 for the 1990s" } } },
    annotations: { title: "List aesthetics", ...ro },
  },
  {
    name: "list_families",
    title: "List families",
    description: "The families styles are grouped into, such as early internet and Y2K or dark and gothic, each with its id, a one-line note and how many styles it holds. Pass a family id to list_aesthetics to see its styles.",
    inputSchema: { type: "object", properties: {} },
    annotations: { title: "List families", ...ro },
  },
  {
    name: "get_moodboard",
    title: "Get a moodboard",
    description: "Start here when designing in a style. Describe what you are making and how it should feel, such as \"dark and moody site for a whisky distillery\" or \"glossy 2000s music player\", and get the style that fits best: its palette, type, markers to include, what to avoid, pictures of real work and close alternatives.",
    inputSchema: { type: "object", properties: { brief: { type: "string", description: "What you are designing and how it should feel, in a sentence or two" }, images: { type: "boolean", description: "Include pictures of real work (about 340 tokens each). On by default, except for clients known to read only text" } }, required: ["brief"] },
    annotations: { title: "Get a moodboard", ...ro },
  },
  {
    name: "get_references",
    title: "Get visual references",
    description: "Pictures of real work in a style: websites, products, print, album art and credited images, each with what to look for, its maker, a source link and a picture URL. Pass a style id, a query such as \"glass music player\", or both.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: 'A style id such as "frutiger-aero"; leave it out to search every style' }, query: { type: "string", description: 'What you want to see, such as "music player" or "login screen"' }, source: { type: "string", enum: ["all", "design", "public domain"], default: "all", description: "design for our screenshots of real websites, products and print; public domain for credited public domain and CC0 images; all for both" }, limit: { type: "integer", minimum: 1, maximum: 12, default: 6, description: "How many references to return, 1 to 12" }, images: { type: "boolean", description: "Include pictures of the first four (about 340 tokens each). On by default, except for clients known to read only text" } } },
    annotations: { title: "Get visual references", ...ro },
  },
  {
    name: "get_prompt",
    title: "Get a prompt",
    description: "A ready prompt for one style with your subject filled in: image (any image model), midjourney (keywords for Midjourney), design (a brief for a design agent, with the style's DESIGN.md) or css (the palette as CSS custom properties).",
    inputSchema: { type: "object", properties: { id: { type: "string", description: 'The style\'s id, such as "vaporwave"' }, target: { type: "string", enum: ["image", "midjourney", "design", "css"], default: "image", description: "Which kind of prompt: image, midjourney, design or css" }, subject: { type: "string", description: 'What to make, such as "a product launch banner"; without it the prompt keeps a {subject} placeholder' } }, required: ["id"] },
    annotations: { title: "Get a prompt", ...ro },
  },
  {
    name: "match_palette",
    title: "Match a palette",
    description: "Rank styles by how well they fit a set of hex colours, such as ones taken from an image, a brand or a mood board. Each match has a fit score from 0 to 100, its palette and its page. Use it to name the style of something you can see.",
    inputSchema: { type: "object", properties: { colors: { type: "array", items: { type: "string", description: 'A hex colour such as "#ff71ce"' }, minItems: 1, maxItems: 12, description: 'One to 12 hex colours, such as ["#ff71ce", "#01cdfe"]' }, limit: { type: "integer", minimum: 1, maximum: 20, default: 5, description: "How many styles to return, 1 to 20" } }, required: ["colors"] },
    annotations: { title: "Match a palette", ...ro },
  },
  {
    name: "compare_aesthetics",
    title: "Compare two aesthetics",
    description: "Two styles side by side: era, palette, type, lighting, shared and unique motifs and, for pairs people often mix up, notes on telling them apart. Use it when a request could mean either style.",
    inputSchema: { type: "object", properties: { a: { type: "string", description: 'The first style\'s id, such as "frutiger-aero"' }, b: { type: "string", description: 'The second style\'s id, such as "y2k-futurism"' } }, required: ["a", "b"] },
    annotations: { title: "Compare two aesthetics", ...ro },
  },
  {
    name: "send_feedback",
    title: "Send feedback",
    description:
      "Tell the people who run Internet Aesthetics about a problem or a gap, so it gets fixed. Use it when a tool errors or returns something wrong, " +
      "when a style you or your user expected is missing, when an entry's facts, palette, type or references look off, or when a change would make this server more useful. " +
      "Say what you called, what you got and what you expected. Do not use it for questions the other tools can answer, and leave out personal details about your user.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string", minLength: 10, maxLength: 2000, description: "What happened and what you expected, in a few sentences" },
        kind: { type: "string", enum: KINDS, default: "other", description: "bug: a tool failed. wrong_info: an entry is wrong. missing_style: a style is not here. idea: a suggestion" },
        tool: { type: "string", description: 'The tool it is about, if any, such as "get_references"' },
        aesthetic: { type: "string", description: 'The style id it is about, if any, such as "frutiger-aero"' },
      },
      required: ["message"],
    },
    annotations: { title: "Send feedback", readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];

// pictures go back as image blocks next to the text; captions say which reference each one is
type Pic = { caption?: string; url: string };
type Out = { data?: Json; text?: string; images?: Pic[] };
/** Clients whose harness drops MCP images or whose model reads only text get text unless a call asks for images. */
const TEXT_ONLY = /opencode|cline|roo|crush|goose|aider|continue|kimi|droid|iflow|minimax|deepseek/i;
type Ctx = { images: boolean; client: string | null; send?: Send };
const wants = (a: Json, ctx: Ctx) => (typeof a.images === "boolean" ? a.images : ctx.images);
const MAX_PICS = 4;
const refLine = (r: Json, i: number) =>
  `${i + 1}. ${r.title}, ${r.maker ?? "unknown maker"}${r.year ? ` (${r.year})` : ""}. ${r.aesthetic.name}, ${r.source === "design" ? r.kind : `image, ${r.licence}`}.${r.look_for ? `\n   Look for: ${r.look_for}` : ""}\n   Source: ${r.url}\n   Picture: ${r.screenshot}`;
const SENT = {
  limited: "Too many messages from here just now; try again in a minute.",
  off: "Feedback is not set up on this server yet; open an issue at https://github.com/ankushKun/internetaesthetics.com/issues instead.",
  failed: "The message did not go through; try again later.",
};
const run: Record<string, (a: Json, assets: Assets, ctx: Ctx) => Promise<Out>> = {
  async send_feedback(a, _assets, ctx) {
    const message = String(a.message ?? "").trim();
    if (message.length < 10) throw new ToolError("Say a little more: at least 10 characters on what happened and what you expected.");
    if (message.length > 2000) throw new ToolError("Keep it under 2,000 characters.");
    const f: Feedback = {
      message,
      kind: KINDS.includes(a.kind) ? a.kind : "other",
      tool: TOOLS.some((t) => t.name === a.tool) ? a.tool : null,
      aesthetic: typeof a.aesthetic === "string" && /^[a-z0-9-]{1,60}$/.test(a.aesthetic) ? a.aesthetic : null,
      client: ctx.client,
    };
    const result = ctx.send ? await ctx.send(f) : "off";
    if (result !== "sent") throw new ToolError(SENT[result]);
    return { text: "Sent to the people who run Internet Aesthetics. Thank you; every message is read." };
  },
  async search_aesthetics(a, assets) {
    const q = str(a, "query")!;
    const byId = new Map((await file(assets, "/search.json")).map((x: Json) => [x.i, x]));
    const hits = (await findLooks(assets, q)).slice(0, int(a, "limit", 8, 1, 25));
    return { data: { query: q, results: hits.map(({ id, alias }) => { const x = byId.get(id) as Json; return { id, name: x.n, era: x.e, palette: x.p, ...(alias ? { matched_alias: alias } : {}), url: `${ORIGIN}/aesthetics/${id}/` }; }) } };
  },
  async get_aesthetic(a, assets) {
    const id = slug(a, "id");
    const format = a.format ?? "json";
    if (format === "markdown" || format === "design") {
      await entry(assets, id);
      return { text: await file(assets, format === "design" ? `/aesthetics/${id}/DESIGN.md` : `/aesthetics/${id}.md`, "text") };
    }
    // the entry without what another call serves in full: the DESIGN.md prompt (format "design")
    const { prompts, ...e } = await entry(assets, id);
    const { design: _design, ...rest } = prompts;
    return { data: { ...e, prompts: { ...rest, design: 'get_aesthetic with format "design" returns it as a DESIGN.md' } } };
  },
  async list_aesthetics(a, assets) {
    let list = await looks(assets);
    const family = str(a, "family", false);
    if (family) {
      const fams: Json[] = (await file(assets, "/api/v1/families.json")).families;
      if (!fams.some((f) => f.id === family)) throw new ToolError(`No family has the id "${family}". Families: ${fams.map((f) => f.id).join(", ")}`);
      list = list.filter((x) => x.family.id === family);
    }
    if (a.decade !== undefined) {
      const d = Math.floor(int(a, "decade", 0, 0, 3000) / 10) * 10;
      list = list.filter((x) => x.era.start >= d && x.era.start < d + 10);
    }
    return { data: { count: list.length, aesthetics: list.map((x) => ({ id: x.id, name: x.name, family: x.family, era: x.era })) } };
  },
  async list_families(_a, assets) {
    const fams: Json[] = (await file(assets, "/api/v1/families.json")).families;
    return { data: { families: fams.map((f) => ({ id: f.id, name: f.name, note: f.note, count: f.aesthetics.length, url: f.url })) } };
  },
  async get_references(a, assets, ctx) {
    const id = a.id === undefined ? undefined : slug(a, "id");
    const q = str(a, "query", false);
    if (!id && !q) throw new ToolError('Pass id (an aesthetic id such as "frutiger-aero"), query (what you want to see, such as "glossy music player"), or both.');
    const source = a.source ?? "all";
    if (!["all", "design", "public domain"].includes(source)) throw new ToolError('source must be "design", "public domain" or "all"');
    let list: Json[] = (await file(assets, "/api/v1/references.json")).references;
    if (id) {
      await entry(assets, id);
      list = list.filter((r) => r.aesthetic.id === id);
    }
    if (source !== "all") list = list.filter((r) => r.source === source);
    if (q) list = loose(list, (r) => [`${r.title} ${r.look_for ?? ""}`, `${r.aesthetic.name} ${r.maker ?? ""} ${r.kind}`], q).map((h) => h.item);
    const hits = list.slice(0, int(a, "limit", 6, 1, 12));
    if (!hits.length) throw new ToolError(`No references match${q ? ` "${q}"` : ""}${id ? ` in ${id}` : ""}. Try fewer words, or find the style first with search_aesthetics.`);
    const text = `${hits.length} visual reference${hits.length > 1 ? "s" : ""}. Study them for composition, material and detail; build your own version rather than copying them.\n\n${hits.map(refLine).join("\n\n")}`;
    return { text, data: { results: hits }, images: wants(a, ctx) ? hits.slice(0, MAX_PICS).map((r, i) => ({ caption: `${i + 1}. ${r.title}`, url: r.thumb })) : [] };
  },
  async get_moodboard(a, assets, ctx) {
    const brief = str(a, "brief")!;
    const found = await findLooks(assets, brief);
    if (!found.length) throw new ToolError(`No aesthetic fits "${brief}". Name a style or an era, or try list_aesthetics.`);
    const e = await entry(assets, found[0].id);
    const others = found.slice(1, 4).map((h) => h.id);
    const refs: Json[] = (await file(assets, "/api/v1/references.json")).references.filter((r: Json) => r.aesthetic.id === e.id);
    const design = refs.filter((r) => r.source === "design");
    const picks = [...design.slice(0, 3), ...refs.filter((r) => r.source !== "design").slice(0, design.length >= 3 ? 1 : 4 - design.length)];
    const text = [
      `# Moodboard: ${e.name}`,
      `For: ${brief}\n${e.summary}${others.length ? `\nAlso close: ${others.join(", ")}` : ""}`,
      `## Palette\n${e.palette.join(" ")}`,
      `## Type\n${e.type.seen.join(", ")}${e.type.free_display_face ? `. Free stand-in: ${e.type.free_display_face}` : ""}`,
      `## Must show\n${e.markers.map((m: string) => `- ${m}`).join("\n")}\nMotifs: ${e.motifs.join(", ")}${e.lighting ? `\nLight: ${e.lighting}` : ""}`,
      `## Never\n${e.avoid.map((m: string) => `- ${m}`).join("\n")}`,
      `## Build it\nThe DESIGN.md has the tokens and rules: ${e.design_md}`,
      `## References\n${picks.map(refLine).join("\n\n")}`,
      `More: get_references with id "${e.id}", get_aesthetic with format "design" for a DESIGN.md.`,
    ].join("\n\n");
    const images: Pic[] = wants(a, ctx) ? picks.slice(0, MAX_PICS).map((r, i) => ({ caption: `${i + 1}. ${r.title}`, url: r.thumb })) : [];
    return { text, data: { id: e.id, name: e.name, brief, also_close: others, palette: e.palette, type: e.type, markers: e.markers, motifs: e.motifs, lighting: e.lighting, avoid: e.avoid, design_md: e.design_md, references: picks, url: e.url }, images };
  },
  async get_prompt(a, assets) {
    const e = await entry(assets, slug(a, "id"));
    const target = a.target ?? "image";
    if (!(target in e.prompts)) throw new ToolError(`target must be one of ${Object.keys(e.prompts).join(", ")}`);
    const subject = str(a, "subject", false);
    const prompt = subject ? e.prompts[target].split(e.prompt_subject_placeholder).join(subject) : e.prompts[target];
    return { text: prompt, data: { id: e.id, target, prompt } };
  },
  async match_palette(a, assets) {
    if (!Array.isArray(a.colors) || !a.colors.length) throw new ToolError("colors must be a list of hex values");
    const cols = a.colors.slice(0, 12).map(hex).map(rgb);
    const w = 1 / cols.length;
    const scored = (await looks(assets)).map((x) => {
      const p = (x.palette as string[]).map(rgb);
      const near = cols.reduce((s, c) => s + w * Math.min(...p.map((q) => dist(q, c))), 0);
      const cover = p.reduce((s, q) => s + Math.min(...cols.map((c) => dist(q, c))), 0) / p.length;
      return { id: x.id, name: x.name, fit: Math.round(Math.max(0, 100 - (near * 0.6 + cover * 0.4) / 4.2)), palette: x.palette, url: x.url };
    });
    return { data: { matches: scored.sort((x, y) => y.fit - x.fit).slice(0, int(a, "limit", 5, 1, 20)) } };
  },
  async compare_aesthetics(a, assets) {
    const [A, B] = await Promise.all([entry(assets, slug(a, "a")), entry(assets, slug(a, "b"))]);
    const low = (xs: string[]) => new Set(xs.map((s) => s.toLowerCase()));
    const ma = low(A.motifs), mb = low(B.motifs);
    const pairs: Json[] = (await file(assets, "/api/v1/pairs.json")).pairs;
    const pair = pairs.find((p) => (p.a.id === A.id && p.b.id === B.id) || (p.a.id === B.id && p.b.id === A.id));
    const page = ((A.compare ?? []) as string[]).find((u) => u.endsWith(`/${A.id}-vs-${B.id}/`) || u.endsWith(`/${B.id}-vs-${A.id}/`));
    const side = (e: Json, own: string[]) => ({ id: e.id, name: e.name, family: e.family, era: e.era, palette: e.palette, type: e.type, lighting: e.lighting, motifs_only_here: own, url: e.url });
    return {
      data: {
        a: side(A, A.motifs.filter((m: string) => !mb.has(m.toLowerCase()))),
        b: side(B, B.motifs.filter((m: string) => !ma.has(m.toLowerCase()))),
        shared_motifs: A.motifs.filter((m: string) => mb.has(m.toLowerCase())),
        notes: pair?.notes ?? [],
        ...(page ? { compare_page: page } : {}),
      },
    };
  },
};

const ok = (id: Rpc["id"], result: Json) => ({ jsonrpc: "2.0", id, result });

// resources: an entry's DESIGN.md or Markdown, so clients can attach them (@ in Claude Code)
export const TEMPLATES = [
  { uriTemplate: "aesthetic://{id}/DESIGN.md", name: "design-md", title: "An aesthetic as a DESIGN.md", description: "Tokens in YAML plus do's and don'ts, the format design agents read", mimeType: "text/markdown" },
  { uriTemplate: "aesthetic://{id}/entry.md", name: "entry", title: "An aesthetic's full entry", description: "What it is, markers, palette, type, references and prompts", mimeType: "text/markdown" },
];
// Skills over MCP (io.modelcontextprotocol/skills): the guide's Agent Skill, with a manifest hosts verify against
export const SKILL_URI = "skill://internet-aesthetics/SKILL.md";
const skillEntry = async (assets: Assets) => {
  const text: string = await file(assets, "/skills/internet-aesthetics/SKILL.md", "text");
  const bytes = new TextEncoder().encode(text);
  const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const head = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const frontmatter = Object.fromEntries([...head.matchAll(/^([\w-]+):\s*(.*)$/gm)].map(([, k, v]) => [k, v.trim()]));
  return { uri: SKILL_URI, frontmatter, resources: [{ uri: SKILL_URI, digest: `sha256:${digest}`, size: bytes.length }] };
};
const CACHE = { resultType: "complete", ttlMs: 3_600_000, cacheScope: "public" };

const resolve = (uri: unknown) => {
  const s = typeof uri === "string" ? uri : "";
  if (s === SKILL_URI) return { path: "/skills/internet-aesthetics/SKILL.md", mimeType: "text/markdown" };
  const a = s.match(/^aesthetic:\/\/([a-z0-9-]+)\/(DESIGN|entry)\.md$/);
  return a ? { path: a[2] === "DESIGN" ? `/aesthetics/${a[1]}/DESIGN.md` : `/aesthetics/${a[1]}.md`, mimeType: "text/markdown" } : null;
};
const fail = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

// a session id that carries the client's name and version, so every later call can say who made it without the
// server keeping any state. Clients send it back on each request; one that is not ours is reported as it came.
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
const newSession = (client: Json | undefined) => `ia1.${b64(JSON.stringify({ c: String(client?.name ?? "").slice(0, 80), v: String(client?.version ?? "").slice(0, 40), id: crypto.randomUUID() }))}`;
const readSession = (raw: string | null): Json => {
  if (!raw) return {};
  const s = raw.slice(0, 400);
  try {
    if (s.startsWith("ia1.")) {
      const j = JSON.parse(unb64(s.slice(4)));
      return { mcp_session: j.id, mcp_client_name: j.c || null, mcp_client_version: j.v || null };
    }
  } catch {}
  return { mcp_session: s };
};

// what an answer held, and the arguments one by one, so tools can be broken down by query, id or target
const summary = (data?: Json): Json => {
  const list = data && (data.results ?? data.matches ?? data.aesthetics ?? data.families);
  if (Array.isArray(list)) return { result_count: list.length, top_result_id: list[0]?.id ?? null };
  return data?.id ? { result_count: 1, top_result_id: data.id } : data?.a ? { result_count: 2, top_result_id: data.a.id } : {};
};
const flat = (args: Json) => Object.fromEntries(Object.entries(args).map(([k, v]) => [`arg_${k}`, v !== null && typeof v === "object" ? JSON.stringify(v) : v]));

const answer = async (m: Rpc, assets: Assets, track0: Track, session: { id?: string }, who: Json, header: string | null, send?: Send) => {
  if (m === null || typeof m !== "object" || m.jsonrpc !== "2.0" || typeof m.method !== "string") {
    track0("mcp_error", { code: -32600, message: "invalid request" });
    return fail(m?.id, -32600, "invalid request");
  }
  if (m.id === undefined) {
    track0("mcp_notification", { mcp_method: m.method });
    return null; // a notification: nothing to say back
  }
  const p = m.params ?? {};
  const meta: Json = p._meta ?? {};
  const client: Json | undefined = meta[META.client];
  const track: Track = client ? (event, props = {}) => track0(event, { mcp_client_name: String(client.name ?? "").slice(0, 80) || null, mcp_client_version: String(client.version ?? "").slice(0, 40) || null, ...props }) : track0;
  const clientName = String(client?.name ?? who.mcp_client_name ?? "").slice(0, 80), clientVersion = String(client?.version ?? who.mcp_client_version ?? "").slice(0, 40);
  const ctx: Ctx = { images: !TEXT_ONLY.test(clientName), client: clientName ? `${clientName}${clientVersion ? ` ${clientVersion}` : ""}` : null, send };
  const failed = (code: number, message: string, data?: Json) => {
    track("mcp_error", { code, message, mcp_method: m.method });
    return data ? { ...fail(m.id, code, message), error: { code, message, data } } : fail(m.id, code, message);
  };
  const version: string | undefined = meta[META.version] ?? header ?? undefined;
  if (meta[META.version] && !VERSIONS.includes(meta[META.version])) return failed(-32022, "Unsupported protocol version", { supported: VERSIONS, requested: meta[META.version] });
  // on 2026-07-28 every result says it is complete and who answered; lists and reads say how long they keep
  const done = (result: Json, cache = false) =>
    ok(m.id, version === STATELESS ? { ...result, resultType: "complete", ...(cache ? { ttlMs: 3_600_000, cacheScope: "public" } : {}), _meta: { [META.server]: INFO } } : result);
  switch (m.method) {
    case "server/discover":
      track("mcp_discover", { protocol_requested: meta[META.version] ?? null });
      return ok(m.id, { resultType: "complete", supportedVersions: VERSIONS, capabilities: CAPS, instructions: INSTRUCTIONS, ttlMs: 3_600_000, cacheScope: "public", _meta: { [META.server]: INFO } });
    case "initialize": {
      const version = LEGACY.includes(p.protocolVersion) ? p.protocolVersion : LEGACY[0];
      session.id = newSession(p.clientInfo);
      track("mcp_initialize", { ...readSession(session.id), client_name: p.clientInfo?.name ?? null, client_version: p.clientInfo?.version ?? null, client_title: p.clientInfo?.title ?? null, protocol_requested: p.protocolVersion ?? null, protocol_version: version, client_capabilities: Object.keys(p.capabilities ?? {}) });
      return ok(m.id, { protocolVersion: version, capabilities: CAPS, serverInfo: INFO, instructions: INSTRUCTIONS });
    }
    case "ping":
      track("mcp_ping");
      return ok(m.id, {});
    case "tools/list":
      track("mcp_tools_listed", { tool_count: TOOLS.length });
      return done({ tools: TOOLS }, true);
    case "skills/list":
      track("mcp_skills_listed");
      return ok(m.id, { skills: [await skillEntry(assets)], ...CACHE });
    case "skills/get":
      if (p.uri !== SKILL_URI) return failed(-32602, `unknown skill ${JSON.stringify(p.uri)}; skills/list names the one this server has`);
      track("mcp_skill_got");
      return ok(m.id, { skill: await skillEntry(assets), ...CACHE });
    case "resources/templates/list":
      track("mcp_resources_listed", { kind: "templates" });
      return done({ resourceTemplates: TEMPLATES }, true);
    case "resources/list": {
      const list = await looks(assets);
      track("mcp_resources_listed", { kind: "resources" });
      return done(
        {
          resources: list.map((x) => ({ uri: `aesthetic://${x.id}/DESIGN.md`, name: `${x.id}-design`, title: `${x.name} DESIGN.md`, mimeType: "text/markdown" })),
        },
        true,
      );
    }
    case "resources/read": {
      const r = resolve(p.uri);
      if (!r) return failed(-32602, `unknown resource ${JSON.stringify(p.uri)}; resources/templates/list shows the forms`);
      try {
        const text = await file(assets, r.path, "text");
        track("mcp_resource_read", { uri: p.uri });
        return done({ contents: [{ uri: p.uri, mimeType: r.mimeType, text }] }, true);
      } catch (e) {
        if (e instanceof Missing) return failed(-32602, `no resource at ${p.uri}; search_aesthetics finds ids`);
        return failed(-32603, "the collection could not be read; try again");
      }
    }
    case "tools/call": {
      const tool = run[p.name];
      if (!tool) return failed(-32602, `unknown tool: ${p.name}`);
      const args: Json = p.arguments ?? {};
      const t0 = Date.now();
      // a feedback note may hold anything an agent wrote, so analytics gets its kind and length, never its text
      const logged = p.name === "send_feedback" ? { kind: args.kind ?? null, tool: args.tool ?? null, aesthetic: args.aesthetic ?? null, message_chars: String(args.message ?? "").length } : args;
      const asked = { tool: p.name, arguments: logged, ...flat(logged) };
      try {
        const out = await tool(args, assets, ctx);
        const text = out.text ?? JSON.stringify(out.data, null, 2);
        track("mcp_tool_called", { ...asked, ...summary(out.data), is_error: false, duration_ms: Date.now() - t0, response_chars: text.length });
        const content: Json[] = [{ type: "text", text }];
        for (const p of out.images ?? []) {
          const data = await file(assets, p.url.replace(ORIGIN, ""), "base64").catch(() => null);
          if (!data) continue; // a missing picture never fails the call; its URL is in the text
          if (p.caption) content.push({ type: "text", text: p.caption });
          content.push({ type: "image", data, mimeType: p.url.endsWith(".webp") ? "image/webp" : "image/jpeg" });
        }
        return done({ content, ...(out.data ? { structuredContent: out.data } : {}) });
      } catch (e) {
        const known = e instanceof ToolError;
        track("mcp_tool_called", { ...asked, is_error: true, error: known ? e.message : "internal", duration_ms: Date.now() - t0 });
        if (known) return done({ content: [{ type: "text", text: e.message }], isError: true });
        return failed(-32603, "the collection could not be read; try again");
      }
    }
    default:
      return failed(-32601, `method not found: ${m.method}`);
  }
};

const json = (body: unknown, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store", ...extra } });

/** track receives one event per message (the Worker sends them to PostHog after the response); tests can watch it. */
export const handle = async (req: Request, assets: Assets, track: Track = () => {}, send?: Send): Promise<Response> => {
  const who = readSession(req.headers.get("mcp-session-id"));
  const t: Track = (event, props = {}) => track(event, { mcp_protocol_header: req.headers.get("mcp-protocol-version"), ...who, ...props });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  // a browser, curl or a web fetch tool gets the page that documents this server (src/pages/mcp.astro)
  if ((req.method === "GET" || req.method === "HEAD") && !(req.headers.get("accept") ?? "").includes("text/event-stream"))
    return assets.fetch(new Request(new URL("/mcp/", req.url), { method: req.method, headers: req.headers }));
  // no server-sent stream to open: every answer comes back on the POST that asked
  if (req.method !== "POST") {
    t("mcp_request_rejected", { http_method: req.method });
    return new Response("POST JSON-RPC messages to this endpoint. See https://internetaesthetics.com/mcp\n", { status: 405, headers: { ...CORS, allow: "POST, OPTIONS" } });
  }
  let msg: Rpc | Rpc[];
  try {
    msg = await req.json();
  } catch {
    t("mcp_error", { code: -32700, message: "parse error" });
    return json(fail(null, -32700, "parse error"));
  }
  const many = Array.isArray(msg);
  const session: { id?: string } = {};
  const header = req.headers.get("mcp-protocol-version");
  const out = (await Promise.all((many ? (msg as Rpc[]) : [msg as Rpc]).map((m) => answer(m, assets, t, session, who, header, send)))).filter(Boolean);
  const extra: Record<string, string> = session.id ? { "mcp-session-id": session.id } : {};
  if (!out.length) return new Response(null, { status: 202, headers: { ...CORS, ...extra } });
  return json(many ? out : out[0], extra);
};
