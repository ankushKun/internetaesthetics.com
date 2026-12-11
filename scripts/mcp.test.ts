// The remote MCP server against the real built data. Run after `pnpm build`: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { handle } from "../worker/mcp.ts";

// stands in for the Worker's static assets binding, reading the built site
const assets = {
  fetch: async (input: Request | string) => {
    const path = new URL(typeof input === "string" ? input : input.url).pathname;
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

test("lists seven read-only tools with object schemas", async () => {
  const { result } = await rpc("tools/list");
  assert.deepEqual(result.tools.map((t: any) => t.name).sort(), ["compare_aesthetics", "get_aesthetic", "get_prompt", "list_aesthetics", "list_families", "match_palette", "search_aesthetics"]);
  for (const t of result.tools) {
    assert.equal(t.inputSchema.type, "object");
    assert.equal(t.annotations.readOnlyHint, true);
  }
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

test("get_prompt fills in the subject", async () => {
  const r = await call("get_prompt", { id: "vaporwave", target: "image", subject: "a tea shop menu" });
  assert.match(r.content[0].text, /^a tea shop menu, in the Vaporwave aesthetic/);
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

test("transport: notifications get 202, GET gets 405, bad JSON and unknown methods are errors", async () => {
  assert.equal((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
  assert.equal((await handle(new Request("https://internetaesthetics.com/mcp"), assets)).status, 405);
  const bad = await handle(new Request("https://internetaesthetics.com/mcp", { method: "POST", body: "{nope" }), assets);
  assert.equal(((await bad.json()) as any).error.code, -32700);
  assert.equal((await rpc("resources/list")).error!.code, -32601);
});
