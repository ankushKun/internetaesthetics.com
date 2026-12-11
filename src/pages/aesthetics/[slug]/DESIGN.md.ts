// Each entry as a DESIGN.md, for agents and tools that read that format. Built in src/lib/designmd.ts.
import type { APIRoute } from "astro";
import { all, get } from "../../../lib/data";
import { designMd } from "../../../lib/designmd";

export const getStaticPaths = () => all.map((a) => ({ params: { slug: a.id } }));
export const GET: APIRoute = ({ params }) => new Response(designMd(get(params.slug!)), { headers: { "content-type": "text/markdown; charset=utf-8" } });
