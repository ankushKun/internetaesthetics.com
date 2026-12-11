// The remote MCP server: stateless Streamable HTTP, JSON replies, read-only tools over the site's own built JSON.
// No keys and no sessions; every request stands alone, like the API it reads.
import { index, rank } from "../src/scripts/find.ts";
import type { Track } from "./analytics.ts";

export type Assets = { fetch(input: Request | string): Promise<Response> };
type Json = Record<string, any>;
type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Json };

const ORIGIN = "https://internetaesthetics.com";
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const INFO = { name: "internet-aesthetics", title: "Internet Aesthetics", version: "1.0.0", websiteUrl: `${ORIGIN}/` };
const INSTRUCTIONS =
  "A field guide to internet aesthetics (Frutiger Aero, vaporwave, liminal space and 160 more). Before designing anything in a named look, " +
  "search for it, then get the entry: use its palette and type, include its markers and motifs, and stay away from everything under avoid. " +
  "When the entry has a kit, get_kit gives a ready stylesheet, component HTML and a picture of the result to start from. " +
  "Images in entries are public domain or CC0 and must keep their credits.";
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
  (searchIndex ??= file(assets, "/search.json").then((d: Json[]) => index(d.map((x) => ({ kind: "look", id: x.i, name: x.n, href: `${ORIGIN}/aesthetics/${x.i}/`, sub: x.e, aliases: x.a ?? [], words: x.t, p: x.p })))).catch((e) => {
    searchIndex = null;
    throw e;
  }));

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

const ro = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };
export const TOOLS = [
  {
    name: "search_aesthetics",
    title: "Search aesthetics",
    description: "Find internet aesthetics by name, alias, colour, era or motif, for example \"y2k\", \"90s\", \"glossy\" or \"web 2.0\". Typos are tolerated. Returns ids for the other tools.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "What to look for" }, limit: { type: "integer", minimum: 1, maximum: 25, default: 8 } }, required: ["query"] },
    annotations: { title: "Search aesthetics", ...ro },
  },
  {
    name: "get_aesthetic",
    title: "Get an aesthetic",
    description: "The full entry for one aesthetic, as JSON, Markdown or a DESIGN.md: summary, origin, markers, motifs, palette, type, lighting, what to avoid, related looks, design references, public domain images with credits, prompt templates and sources.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: 'An id such as "frutiger-aero"' }, format: { type: "string", enum: ["json", "markdown", "design"], default: "json", description: "design returns a DESIGN.md: tokens in YAML plus do's and don'ts" } }, required: ["id"] },
    annotations: { title: "Get an aesthetic", ...ro },
  },
  {
    name: "list_aesthetics",
    title: "List aesthetics",
    description: "Every aesthetic in short form, most popular first. Narrow it to one family, or to the decade a look started.",
    inputSchema: { type: "object", properties: { family: { type: "string", description: "A family id from list_families" }, decade: { type: "integer", description: "The decade a look started, such as 1990" } } },
    annotations: { title: "List aesthetics", ...ro },
  },
  {
    name: "list_families",
    title: "List families",
    description: "The families the collection is grouped into, such as early internet and Y2K, or dark and gothic, with how many looks each holds.",
    inputSchema: { type: "object", properties: {} },
    annotations: { title: "List families", ...ro },
  },
  {
    name: "get_kit",
    title: "Get a UI kit",
    description: "A ready-made UI kit for one aesthetic, built to copy: the stylesheet (tokens, fonts and every component), HTML for nav, hero, buttons, a window, an input, badges and a list, the tokens as a Tailwind v4 @theme, rules for applying the look, and a picture of the kit rendered. Only some aesthetics have one; list_aesthetics marks them.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: 'An id such as "frutiger-aero"' }, image: { type: "boolean", default: true, description: "Include the preview picture (about 1,000 tokens)" } }, required: ["id"] },
    annotations: { title: "Get a UI kit", ...ro },
  },
  {
    name: "get_prompt",
    title: "Get a prompt",
    description: "A ready prompt for one aesthetic, built from its entry, with your subject filled in. Targets: image (general image models), midjourney, design (a brief for a design agent) and css (design tokens).",
    inputSchema: { type: "object", properties: { id: { type: "string" }, target: { type: "string", enum: ["image", "midjourney", "design", "css"], default: "image" }, subject: { type: "string", description: 'What to make, such as "a product launch banner"' } }, required: ["id"] },
    annotations: { title: "Get a prompt", ...ro },
  },
  {
    name: "match_palette",
    title: "Match a palette",
    description: "Which aesthetics fit a set of colours. Pass hex colours taken from an image, a brand or a mood board; returns the closest looks with a fit from 0 to 100.",
    inputSchema: { type: "object", properties: { colors: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 12, description: 'Hex colours such as "#ff71ce"' }, limit: { type: "integer", minimum: 1, maximum: 20, default: 5 } }, required: ["colors"] },
    annotations: { title: "Match a palette", ...ro },
  },
  {
    name: "compare_aesthetics",
    title: "Compare two aesthetics",
    description: "Two aesthetics side by side: eras, palettes, type, light, the motifs they share and the ones only each has, plus the editors' notes on telling them apart when the pair is one people often confuse.",
    inputSchema: { type: "object", properties: { a: { type: "string", description: "An aesthetic id" }, b: { type: "string", description: "Another aesthetic id" } }, required: ["a", "b"] },
    annotations: { title: "Compare two aesthetics", ...ro },
  },
];

type Out = { data?: Json; text?: string; image?: string };
const run: Record<string, (a: Json, assets: Assets) => Promise<Out>> = {
  async search_aesthetics(a, assets) {
    const q = str(a, "query")!;
    const hits = rank(await searchable(assets), q).slice(0, int(a, "limit", 8, 1, 25));
    return { data: { query: q, results: hits.map(({ item, alias }) => ({ id: item.id, name: item.name, era: item.sub, palette: item.p, ...(alias ? { matched_alias: alias } : {}), url: item.href })) } };
  },
  async get_aesthetic(a, assets) {
    const id = slug(a, "id");
    const format = a.format ?? "json";
    if (format === "markdown" || format === "design") {
      await entry(assets, id);
      return { text: await file(assets, format === "design" ? `/aesthetics/${id}/DESIGN.md` : `/aesthetics/${id}.md`, "text") };
    }
    return { data: await entry(assets, id) };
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
    return { data: { count: list.length, aesthetics: list.map((x) => ({ id: x.id, name: x.name, family: x.family, era: x.era, ...(x.kit ? { kit: true } : {}) })) } };
  },
  async list_families(_a, assets) {
    const fams: Json[] = (await file(assets, "/api/v1/families.json")).families;
    return { data: { families: fams.map((f) => ({ id: f.id, name: f.name, note: f.note, count: f.aesthetics.length, url: f.url })) } };
  },
  async get_kit(a, assets) {
    const e = await entry(assets, slug(a, "id"));
    if (!e.kit) {
      const have = (await looks(assets)).filter((x) => x.kit).map((x) => x.id);
      throw new ToolError(`${e.name} has no UI kit yet. Kits: ${have.join(", ")}. get_aesthetic has its palette, type and rules to build one.`);
    }
    const k = e.kit;
    const css = await file(assets, `/kits/${e.id}.css`, "text");
    const block = (lang: string, code: string) => "```" + lang + "\n" + code.trim() + "\n```";
    const text = [
      `# ${e.name} UI kit`,
      `${k.use}\nLive page: ${k.page}\nStylesheet: ${k.stylesheet}${k.preview ? `\nPreview: ${k.preview}` : ""}`,
      `## Rules\n${k.notes.map((n: string) => `- ${n}`).join("\n")}`,
      `## Stylesheet\n${block("css", css)}`,
      `## Components\n${k.components.map((c: Json) => `### ${c.name}\n${block("html", c.html)}`).join("\n\n")}`,
      `## Tailwind v4\n${block("css", k.tailwind)}`,
    ].join("\n\n");
    const image = a.image !== false && k.preview ? await file(assets, `/kits/${e.id}.jpg`, "base64") : undefined;
    return { text, data: { id: e.id, name: e.name, ...k, css }, image };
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
    const side = (e: Json, own: string[]) => ({ id: e.id, name: e.name, family: e.family, era: e.era, palette: e.palette, type: e.type, lighting: e.lighting, motifs_only_here: own, url: e.url });
    return {
      data: {
        a: side(A, A.motifs.filter((m: string) => !mb.has(m.toLowerCase()))),
        b: side(B, B.motifs.filter((m: string) => !ma.has(m.toLowerCase()))),
        shared_motifs: A.motifs.filter((m: string) => mb.has(m.toLowerCase())),
        notes: pair?.notes ?? [],
        ...(pair ? { compare_page: pair.url } : {}),
      },
    };
  },
};

const ok = (id: Rpc["id"], result: Json) => ({ jsonrpc: "2.0", id, result });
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

const answer = async (m: Rpc, assets: Assets, track: Track, session: { id?: string }) => {
  if (m === null || typeof m !== "object" || m.jsonrpc !== "2.0" || typeof m.method !== "string") {
    track("mcp_error", { code: -32600, message: "invalid request" });
    return fail(m?.id, -32600, "invalid request");
  }
  if (m.id === undefined) {
    track("mcp_notification", { mcp_method: m.method });
    return null; // a notification: nothing to say back
  }
  const p = m.params ?? {};
  const failed = (code: number, message: string) => {
    track("mcp_error", { code, message, mcp_method: m.method });
    return fail(m.id, code, message);
  };
  switch (m.method) {
    case "initialize": {
      const version = VERSIONS.includes(p.protocolVersion) ? p.protocolVersion : VERSIONS[0];
      session.id = newSession(p.clientInfo);
      track("mcp_initialize", { ...readSession(session.id), client_name: p.clientInfo?.name ?? null, client_version: p.clientInfo?.version ?? null, client_title: p.clientInfo?.title ?? null, protocol_requested: p.protocolVersion ?? null, protocol_version: version, client_capabilities: Object.keys(p.capabilities ?? {}) });
      return ok(m.id, { protocolVersion: version, capabilities: { tools: { listChanged: false } }, serverInfo: INFO, instructions: INSTRUCTIONS });
    }
    case "ping":
      track("mcp_ping");
      return ok(m.id, {});
    case "tools/list":
      track("mcp_tools_listed", { tool_count: TOOLS.length });
      return ok(m.id, { tools: TOOLS });
    case "tools/call": {
      const tool = run[p.name];
      if (!tool) return failed(-32602, `unknown tool: ${p.name}`);
      const args: Json = p.arguments ?? {};
      const t0 = Date.now();
      const asked = { tool: p.name, arguments: args, ...flat(args) };
      try {
        const out = await tool(args, assets);
        const text = out.text ?? JSON.stringify(out.data, null, 2);
        track("mcp_tool_called", { ...asked, ...summary(out.data), is_error: false, duration_ms: Date.now() - t0, response_chars: text.length });
        const content: Json[] = [{ type: "text", text }];
        if (out.image) content.push({ type: "image", data: out.image, mimeType: "image/jpeg" });
        return ok(m.id, { content, ...(out.data ? { structuredContent: out.data } : {}) });
      } catch (e) {
        const known = e instanceof ToolError;
        track("mcp_tool_called", { ...asked, is_error: true, error: known ? e.message : "internal", duration_ms: Date.now() - t0 });
        if (known) return ok(m.id, { content: [{ type: "text", text: e.message }], isError: true });
        return failed(-32603, "the collection could not be read; try again");
      }
    }
    default:
      return failed(-32601, `method not found: ${m.method}`);
  }
};

const json = (body: unknown, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store", ...extra } });

/** track receives one event per message (the Worker sends them to PostHog after the response); tests can watch it. */
export const handle = async (req: Request, assets: Assets, track: Track = () => {}): Promise<Response> => {
  const who = readSession(req.headers.get("mcp-session-id"));
  const t: Track = (event, props = {}) => track(event, { mcp_protocol_header: req.headers.get("mcp-protocol-version"), ...who, ...props });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  // no server-sent stream to open: every answer comes back on the POST that asked
  if (req.method !== "POST") {
    t("mcp_request_rejected", { http_method: req.method });
    return new Response("POST JSON-RPC messages to this endpoint. See https://internetaesthetics.com/agents/#mcp\n", { status: 405, headers: { ...CORS, allow: "POST, OPTIONS" } });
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
  const out = (await Promise.all((many ? (msg as Rpc[]) : [msg as Rpc]).map((m) => answer(m, assets, t, session)))).filter(Boolean);
  const extra: Record<string, string> = session.id ? { "mcp-session-id": session.id } : {};
  if (!out.length) return new Response(null, { status: 202, headers: { ...CORS, ...extra } });
  return json(many ? out : out[0], extra);
};
