import type { APIRoute } from "astro";
import { all, ranked } from "../lib/data";
import { markdown } from "../lib/entry";

export const GET: APIRoute = async () => {
  const parts = await Promise.all(ranked.map(markdown));
  const body = `# Internet Aesthetics, every entry\n\n${all.length} entries, most looked-up first.\n\n${parts.map((p) => p.replace(/^# /, "---\n\n# ")).join("\n")}`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
