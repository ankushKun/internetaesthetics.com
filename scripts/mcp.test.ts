// The remote MCP server against the real built data. Run after `pnpm build`: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { handle } from "../worker/mcp.ts";

// stands in for the Worker's static assets binding, reading the built site
const assets = {
  fetch: async (input: Request | string) => {
    const path = new URL(typeof input === "string" ? input : input.url).pathname.replace(/\/$/, "/index.html");
    try {
      return new Response(await readFile(new URL(`../dist${path}`, import.meta.url)));
    } catch {
      return new Response("not found", { status: 404 });
    }
  },
};
const post = (body: unknown) => handle(new Request("https://internetaesthetics.com/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify(body) }), assets);
const rpc = async (method: string, params?: unknown) => (await (await post({ jsonrpc: "2.0", id: 1, method, params })).json()) as { result?: any; error?: { code: number } };
const call = async (name: string, args: unknown) => (await rpc("tools/call", { name, arguments: args })).result;

test("initialize agrees on a protocol version and offers tools", async () => {
  const { result } = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
  assert.equal(result.protocolVersion, "2025-06-18");
  assert.equal(result.serverInfo.name, "internet-aesthetics");
  assert.ok(result.capabilities.tools);
});

test("an unknown protocol version gets the newest one the server speaks", async () => {
  const { result } = await rpc("initialize", { protocolVersion: "1999-01-01", capabilities: {}, clientInfo: { name: "test", version: "1" } });
  assert.match(result.protocolVersion, /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(result.protocolVersion, "1999-01-01");
});

const meta = (client = "test") => ({ "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientInfo": { name: client, version: "1" }, "io.modelcontextprotocol/clientCapabilities": {} });

test("server/discover names the versions, capabilities and server", async () => {
  const { result } = await rpc("server/discover", { _meta: meta() });
  assert.ok(result.supportedVersions.includes("2026-07-28") && result.supportedVersions.includes("2025-11-25"));
  assert.ok(result.capabilities.tools && result.capabilities.resources);
  assert.equal(result.resultType, "complete");
  assert.equal(result._meta["io.modelcontextprotocol/serverInfo"].name, "internet-aesthetics");
  assert.equal(typeof result.ttlMs, "number");
});

test("2026-07-28 requests work without initialize and read the client from _meta", async () => {
  const r = (await rpc("tools/call", { name: "get_references", arguments: { id: "vaporwave", limit: 2 }, _meta: meta("opencode") })).result;
  assert.equal(r.resultType, "complete");
  assert.ok(r.content.every((c: any) => c.type === "text"), "a text-only client named in _meta gets no pictures");
  const list = (await rpc("tools/list", { _meta: meta() })).result;
  assert.equal(list.cacheScope, "public");
  const bad = await rpc("tools/list", { _meta: { ...meta(), "io.modelcontextprotocol/protocolVersion": "1900-01-01" } });
  assert.equal(bad.error!.code, -32022);
});

test("resources: each look's DESIGN.md and entry can be attached", async () => {
  const t = (await rpc("resources/templates/list")).result;
  assert.ok(t.resourceTemplates.some((x: any) => x.uriTemplate === "aesthetic://{id}/DESIGN.md"));
  const list = (await rpc("resources/list")).result.resources;
  assert.ok(list.some((x: any) => x.uri === "aesthetic://frutiger-aero/DESIGN.md"));
  const d = (await rpc("resources/read", { uri: "aesthetic://vaporwave/DESIGN.md" })).result.contents[0];
  assert.match(d.text, /^---\nversion: alpha/);
  const m = (await rpc("resources/read", { uri: "aesthetic://vaporwave/entry.md" })).result.contents[0];
  assert.match(m.text, /^# Vaporwave/);
  assert.equal((await rpc("resources/read", { uri: "aesthetic://nope/DESIGN.md" })).error!.code, -32602);
});

test("skills over MCP: the Agent Skill is listed with a manifest that matches what resources/read serves", async () => {
  const d = (await rpc("server/discover", { _meta: meta() })).result;
  assert.ok(d.capabilities.extensions["io.modelcontextprotocol/skills"]);
  const { skills } = (await rpc("skills/list")).result;
  assert.equal(skills.length, 1);
  const [s] = skills;
  assert.equal(s.frontmatter.name, "internet-aesthetics");
  const text = (await rpc("resources/read", { uri: s.uri })).result.contents[0].text;
  const bytes = new TextEncoder().encode(text);
  const hex = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
  assert.equal(s.resources[0].digest, `sha256:${hex}`);
  assert.equal(s.resources[0].size, bytes.length);
  assert.equal((await rpc("skills/get", { uri: s.uri })).result.skill.uri, s.uri);
  assert.equal((await rpc("skills/get", { uri: "skill://nope/SKILL.md" })).error!.code, -32602);
});

test("lists nine read-only tools and one that sends feedback, all with object schemas", async () => {
  const { result } = await rpc("tools/list");
  assert.deepEqual(result.tools.map((t: any) => t.name).sort(), ["compare_aesthetics", "get_aesthetic", "get_moodboard", "get_prompt", "get_references", "list_aesthetics", "list_families", "match_palette", "search_aesthetics", "send_feedback"]);
  for (const t of result.tools) {
    assert.equal(t.inputSchema.type, "object");
    assert.equal(t.annotations.readOnlyHint, t.name !== "send_feedback");
  }
  const fb = result.tools.find((t: any) => t.name === "send_feedback");
  assert.deepEqual(fb.inputSchema.required, ["message"]);
  assert.equal(fb.annotations.destructiveHint, false);
  assert.equal(fb.annotations.openWorldHint, true);
});

// feedback: the Worker's sender stands in, recording what it was given and answering as told
const feedbackCall = async (args: unknown, answer: "sent" | "limited" | "off" | "failed" = "sent") => {
  const sent: any[] = [], events: [string, any][] = [];
  const send = async (f: unknown) => (sent.push(f), answer);
  const req = new Request("https://internetaesthetics.com/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "send_feedback", arguments: args, _meta: meta("claude-code") } }) });
  const { result } = (await (await handle(req, assets, (e, p) => events.push([e, p]), send)).json()) as { result: any };
  return { result, sent, events };
};

test("the instructions tell agents when to send feedback", async () => {
  const { result } = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
  assert.match(result.instructions, /send_feedback/);
});

test("send_feedback passes a clean message on, with the client, and says it was sent", async () => {
  const { result, sent } = await feedbackCall({ message: "  search_aesthetics missed liminal space for 'empty mall at night'.  ", kind: "bug", tool: "search_aesthetics", aesthetic: "liminal-space" });
  assert.equal(result.isError, undefined);
  assert.match(result.content[0].text, /sent/i);
  assert.deepEqual(sent, [{ message: "search_aesthetics missed liminal space for 'empty mall at night'.", kind: "bug", tool: "search_aesthetics", aesthetic: "liminal-space", client: "claude-code 1" }]);
});

test("send_feedback drops a tool or kind it does not know and refuses a message too short to act on", async () => {
  const { sent } = await feedbackCall({ message: "The palette for goth reads too warm to me.", kind: "rant", tool: "rm -rf" });
  assert.deepEqual(sent[0], { message: "The palette for goth reads too warm to me.", kind: "other", tool: null, aesthetic: null, client: "claude-code 1" });
  const short = await feedbackCall({ message: "hi" });
  assert.equal(short.result.isError, true);
  assert.equal(short.sent.length, 0);
});

test("send_feedback is honest when it is rate limited, not set up, or Discord fails", async () => {
  for (const [answer, says] of [["limited", /minute/], ["off", /not set up/], ["failed", /did not go through/]] as const) {
    const { result } = await feedbackCall({ message: "A message long enough to send." }, answer);
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, says);
  }
});

test("feedback text stays out of analytics", async () => {
  const { events } = await feedbackCall({ message: "Private-ish detail that should not reach analytics.", kind: "idea" });
  const ev = events.find(([e]) => e === "mcp_tool_called")![1];
  assert.equal(ev.tool, "send_feedback");
  assert.equal(ev.arg_kind, "idea");
  assert.ok(!JSON.stringify(ev).includes("Private-ish"));
});

test("search tolerates typos and returns structured results", async () => {
  const r = await call("search_aesthetics", { query: "frutigr" });
  assert.equal(r.structuredContent.results[0].id, "frutiger-aero");
  assert.equal(JSON.parse(r.content[0].text).results[0].id, "frutiger-aero");
});

test("an unknown id is a tool error that suggests close names", async () => {
  const r = await call("get_aesthetic", { id: "vaporwav" });
  assert.equal(r.isError, true);
  assert.match(r.content[0].text, /vaporwave/);
});

test("get_aesthetic returns the full entry, or its markdown", async () => {
  assert.deepEqual((await call("get_aesthetic", { id: "vaporwave" })).structuredContent.palette.length > 0, true);
  assert.match((await call("get_aesthetic", { id: "vaporwave", format: "markdown" })).content[0].text, /^# Vaporwave/m);
});

test("get_aesthetic can return a DESIGN.md with the palette as tokens", async () => {
  const r = await call("get_aesthetic", { id: "vaporwave", format: "design" });
  assert.match(r.content[0].text, /^---\nversion: alpha\n/);
  assert.match(r.content[0].text, /palette-1: "#ff71ce"/);
  assert.match(r.content[0].text, /## Do's and Don'ts/);
});

test("get_prompt fills in the subject", async () => {
  const r = await call("get_prompt", { id: "vaporwave", target: "image", subject: "a tea shop menu" });
  assert.match(r.content[0].text, /^a tea shop menu, in the Vaporwave aesthetic/);
});

test("UI kits are unpublished: no tool, resource, entry field or file serves one", async () => {
  const { result } = await rpc("tools/list");
  assert.ok(!result.tools.some((t: any) => /kit/.test(t.name + t.description)));
  assert.ok(!(await rpc("resources/list")).result.resources.some((x: any) => x.uri.startsWith("kit://")));
  const e = await call("get_aesthetic", { id: "frutiger-aero" });
  assert.ok(!("kit" in e.structuredContent));
  for (const path of ["../dist/kits", "../dist/api/v1/kits.json"]) assert.ok(!existsSync(new URL(path, import.meta.url)), `${path} is built`);
});

test("get_references shows a look's references as captioned pictures", async () => {
  const r = await call("get_references", { id: "frutiger-aero", limit: 3 });
  assert.equal(r.structuredContent.results.length, 3);
  assert.ok(r.structuredContent.results.every((x: any) => x.aesthetic.id === "frutiger-aero" && x.thumb && x.screenshot));
  const kinds = r.content.map((c: any) => c.type);
  assert.deepEqual(kinds, ["text", "text", "image", "text", "image", "text", "image"]);
  assert.match(r.content[1].text, /^1\. /);
});

test("get_references searches across looks by what to look for", async () => {
  const r = await call("get_references", { query: "glass gel buttons aurora", images: false });
  assert.ok(r.structuredContent.results.length > 0);
  assert.ok(r.structuredContent.results.some((x: any) => x.aesthetic.id === "frutiger-aero"));
  assert.ok(r.content.every((c: any) => c.type === "text"));
});

test("text-only clients get references without pictures unless they ask", async () => {
  const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "opencode", version: "1" } } });
  const sid = init.headers.get("mcp-session-id")!;
  const ask = async (args: unknown) => (await (await handle(new Request("https://internetaesthetics.com/mcp", { method: "POST", headers: { "content-type": "application/json", "mcp-session-id": sid }, body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_references", arguments: args } }) }), assets)).json()).result;
  assert.ok((await ask({ id: "vaporwave" })).content.every((c: any) => c.type === "text"));
  assert.ok((await ask({ id: "vaporwave", images: true })).content.some((c: any) => c.type === "image"));
});

test("get_moodboard turns a plain brief into a look with its references and pictures", async () => {
  const r = await call("get_moodboard", { brief: "candlelit library with old serif books" });
  assert.equal(r.structuredContent.id, "dark-academia");
  assert.ok(r.structuredContent.references.length > 0);
  assert.match(r.content[0].text, /## Never/);
  assert.ok(r.content.some((c: any) => c.type === "image"));
});

test("search falls back to any-word matching for briefs", async () => {
  const r = await call("search_aesthetics", { query: "glossy music player for a 2000s vibe" });
  assert.ok(r.structuredContent.results.length > 0);
});

test("list filters by family and decade", async () => {
  const fam = await call("list_aesthetics", { family: "early-internet-and-y2k" });
  assert.ok(fam.structuredContent.aesthetics.every((a: any) => a.family.id === "early-internet-and-y2k"));
  const dec = await call("list_aesthetics", { decade: 1980 });
  assert.ok(dec.structuredContent.aesthetics.length > 0 && dec.structuredContent.aesthetics.every((a: any) => a.era.start >= 1980 && a.era.start < 1990));
  assert.equal((await call("list_families", {})).structuredContent.families.length, 12);
});

test("a look's own palette matches it first", async () => {
  const r = await call("match_palette", { colors: ["#ff71ce", "#01cdfe", "#05ffa1", "#b967ff"] });
  assert.equal(r.structuredContent.matches[0].id, "vaporwave");
  assert.equal((await call("match_palette", { colors: ["blue"] })).isError, true);
});

test("compare carries the editors' notes for a curated pair", async () => {
  const r = await call("compare_aesthetics", { a: "miami-vice", b: "vaporwave" });
  assert.ok(r.structuredContent.notes.length > 0);
  assert.equal(r.structuredContent.a.id, "miami-vice");
});

test("compare links the page for two related styles, and none for two that are not", async () => {
  const r = await call("compare_aesthetics", { a: "vaporwave", b: "mallsoft" });
  assert.equal(r.structuredContent.compare_page, "https://internetaesthetics.com/compare/mallsoft-vs-vaporwave/");
  assert.deepEqual(r.structuredContent.notes, []);
  assert.equal((await call("compare_aesthetics", { a: "vaporwave", b: "cottagecore" })).structuredContent.compare_page, undefined);
});

test("transport: notifications get 202, a stream GET gets 405, bad JSON and unknown methods are errors", async () => {
  assert.equal((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
  assert.equal((await handle(new Request("https://internetaesthetics.com/mcp", { headers: { accept: "text/event-stream" } }), assets)).status, 405);
  const bad = await handle(new Request("https://internetaesthetics.com/mcp", { method: "POST", body: "{nope" }), assets);
  assert.equal(((await bad.json()) as any).error.code, -32700);
  assert.equal((await rpc("prompts/get")).error!.code, -32601);
});

test("a browser at /mcp gets the page about the server", async () => {
  const res = await handle(new Request("https://internetaesthetics.com/mcp", { headers: { accept: "text/html,application/xhtml+xml" } }), assets);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /<h1>mcp server<\/h1>/);
});

// analytics: what the server reports about each message, through the track function the Worker passes in
const spy = () => {
  const seen: { event: string; props: Record<string, any> }[] = [];
  return { seen, track: (event: string, props: Record<string, unknown> = {}) => void seen.push({ event, props }) };
};
const send = (body: unknown, track: (e: string, p?: Record<string, unknown>) => void, session?: string) =>
  handle(new Request("https://internetaesthetics.com/mcp", { method: "POST", headers: { "content-type": "application/json", ...(session ? { "mcp-session-id": session } : {}) }, body: JSON.stringify(body) }), assets, track);

test("initialize hands out a session id that carries the client into every later event", async () => {
  const s = spy();
  const init = await send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test-client", version: "9.1" } } }, s.track);
  const session = init.headers.get("mcp-session-id")!;
  assert.match(session, /^[\x21-\x7e]+$/);
  assert.equal(s.seen[0].event, "mcp_initialize");
  assert.equal(s.seen[0].props.client_name, "test-client");
  await send({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "search_aesthetics", arguments: { query: "aero" } } }, s.track, session);
  const call = s.seen.find((x) => x.event === "mcp_tool_called")!;
  assert.equal(call.props.tool, "search_aesthetics");
  assert.equal(call.props.arg_query, "aero");
  assert.equal(call.props.mcp_client_name, "test-client");
  assert.equal(call.props.mcp_client_version, "9.1");
  assert.equal(call.props.top_result_id, "frutiger-aero");
  assert.ok(call.props.result_count > 0);
  assert.equal(call.props.is_error, false);
});

test("tool errors, protocol errors and refused requests are reported", async () => {
  const s = spy();
  await send({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_aesthetic", arguments: { id: "nope-nope" } } }, s.track);
  await send({ jsonrpc: "2.0", id: 2, method: "prompts/get" }, s.track);
  await handle(new Request("https://internetaesthetics.com/mcp", { headers: { accept: "text/event-stream" } }), assets, s.track);
  assert.equal(s.seen[0].props.is_error, true);
  assert.match(String(s.seen[0].props.error), /No aesthetic/);
  assert.deepEqual([s.seen[1].event, s.seen[1].props.code], ["mcp_error", -32601]);
  assert.deepEqual([s.seen[2].event, s.seen[2].props.http_method], ["mcp_request_rejected", "GET"]);
});

test("a session id that is not ours is kept as is and never breaks a call", async () => {
  const s = spy();
  const r = await send({ jsonrpc: "2.0", id: 1, method: "ping" }, s.track, "someone-elses-session");
  assert.equal(r.status, 200);
  assert.equal(s.seen[0].props.mcp_session, "someone-elses-session");
});
