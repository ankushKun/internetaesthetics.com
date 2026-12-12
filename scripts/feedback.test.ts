// Delivering an agent's feedback to Discord: the embed, the limits, and the honest answers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { sender } from "../worker/feedback.ts";

const note = { message: "search_aesthetics missed liminal space.", kind: "bug", tool: "search_aesthetics", aesthetic: "liminal-space", client: "claude-code 1" };
const HOOK = "https://discord.com/api/webhooks/1/abc";
const open = { limit: async () => ({ success: true }) };
const shut = { limit: async () => ({ success: false }) };

// Discord is the outside call; stand it in and put the real fetch back after
const withDiscord = async (status: number, run: (calls: { url: string; init: RequestInit }[]) => Promise<void>) => {
  const real = globalThis.fetch, calls: { url: string; init: RequestInit }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => (calls.push({ url: String(url), init }), new Response(null, { status }))) as typeof fetch;
  try { await run(calls); } finally { globalThis.fetch = real; }
};

test("feedback goes to Discord as an embed that cannot ping anyone", async () => {
  await withDiscord(204, async (calls) => {
    assert.equal(await sender({ DISCORD_FEEDBACK_WEBHOOK: HOOK, FEEDBACK_PER_IP: open, FEEDBACK_ALL: open }, "1.2.3.4")(note), "sent");
    assert.equal(calls.length, 1);
    assert.ok(calls[0].url.startsWith(HOOK));
    const body = JSON.parse(String(calls[0].init.body));
    assert.deepEqual(body.allowed_mentions, { parse: [] });
    assert.equal(body.content, undefined);
    const [embed] = body.embeds;
    assert.equal(embed.description, note.message);
    assert.match(embed.title, /Bug/);
    assert.ok(embed.fields.some((f: any) => f.value.includes("claude-code 1")));
    assert.ok(embed.fields.some((f: any) => f.value.includes("https://internetaesthetics.com/aesthetics/liminal-space/")));
  });
});

test("without a webhook, feedback is off and nothing is sent", async () => {
  await withDiscord(204, async (calls) => {
    assert.equal(await sender({ FEEDBACK_PER_IP: open, FEEDBACK_ALL: open }, "1.2.3.4")(note), "off");
    assert.equal(calls.length, 0);
  });
});

test("the per-address and overall limits stop a message before it reaches Discord", async () => {
  await withDiscord(204, async (calls) => {
    const keys: string[] = [];
    const perIp = { limit: async ({ key }: { key: string }) => (keys.push(key), { success: false }) };
    assert.equal(await sender({ DISCORD_FEEDBACK_WEBHOOK: HOOK, FEEDBACK_PER_IP: perIp, FEEDBACK_ALL: open }, "1.2.3.4")(note), "limited");
    assert.deepEqual(keys, ["1.2.3.4"]);
    assert.equal(await sender({ DISCORD_FEEDBACK_WEBHOOK: HOOK, FEEDBACK_PER_IP: open, FEEDBACK_ALL: shut }, "1.2.3.4")(note), "limited");
    assert.equal(calls.length, 0);
  });
});

test("a Discord error is reported as failed, not sent", async () => {
  await withDiscord(500, async () => {
    assert.equal(await sender({ DISCORD_FEEDBACK_WEBHOOK: HOOK, FEEDBACK_PER_IP: open, FEEDBACK_ALL: open }, "1.2.3.4")(note), "failed");
  });
});
