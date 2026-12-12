// Feedback from agents, delivered to the founder's Discord through a webhook (the DISCORD_FEEDBACK_WEBHOOK secret).
// The MCP server is public and keyless, so two Cloudflare rate limiters guard the channel: a few messages a minute per
// address and a ceiling for everyone. The note goes as an embed with mentions turned off, so it can never ping anyone.
import type { Feedback, Send } from "./mcp.ts";

type Limiter = { limit(o: { key: string }): Promise<{ success: boolean }> };
export type FeedbackEnv = { DISCORD_FEEDBACK_WEBHOOK?: string; FEEDBACK_PER_IP?: Limiter; FEEDBACK_ALL?: Limiter };

const LOOK: Record<string, [string, number]> = {
  bug: ["Bug", 0xe5484d],
  wrong_info: ["Wrong info", 0xf5a524],
  missing_style: ["Missing style", 0x3b82f6],
  idea: ["Idea", 0x30a46c],
  other: ["Feedback", 0x8b8d98],
};

const embed = (f: Feedback) => {
  const [label, color] = LOOK[f.kind] ?? LOOK.other;
  const fields = [
    { name: "Client", value: f.client ?? "not given", inline: true },
    ...(f.tool ? [{ name: "Tool", value: `\`${f.tool}\``, inline: true }] : []),
    ...(f.aesthetic ? [{ name: "Style", value: `https://internetaesthetics.com/aesthetics/${f.aesthetic}/`, inline: false }] : []),
  ];
  return { title: f.tool ? `${label}: ${f.tool}` : label, description: f.message, color, fields, footer: { text: "send_feedback over MCP" }, timestamp: new Date().toISOString() };
};

/** The sender the MCP server calls; ip keys the per-address limit. */
export const sender =
  (env: FeedbackEnv, ip: string): Send =>
  async (f) => {
    if (!env.DISCORD_FEEDBACK_WEBHOOK) return "off";
    if (env.FEEDBACK_PER_IP && !(await env.FEEDBACK_PER_IP.limit({ key: ip })).success) return "limited";
    if (env.FEEDBACK_ALL && !(await env.FEEDBACK_ALL.limit({ key: "all" })).success) return "limited";
    const res = await fetch(`${env.DISCORD_FEEDBACK_WEBHOOK}?wait=true`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "Internet Aesthetics MCP", allowed_mentions: { parse: [] }, embeds: [embed(f)] }),
    }).catch(() => null);
    return res?.ok ? "sent" : "failed";
  };
