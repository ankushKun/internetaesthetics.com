// Markdown twin of each entry, for agents and answer engines. Linked from the page head and from /llms.txt.
import type { APIRoute } from "astro";
import { all, get } from "../../lib/data";
import { markdown } from "../../lib/entry";

export const getStaticPaths = () => all.map((a) => ({ params: { slug: a.id } }));
export const GET: APIRoute = async ({ params }) =>
  new Response(await markdown(get(params.slug!)), { headers: { "content-type": "text/markdown; charset=utf-8" } });
