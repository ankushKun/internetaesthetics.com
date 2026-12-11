import type { APIRoute } from "astro";
import { all, get } from "../../../../lib/data";
import { entry } from "../../../../lib/entry";

export const getStaticPaths = () => all.map((a) => ({ params: { id: a.id } }));
export const GET: APIRoute = async ({ params }) => Response.json(await entry(get(params.id!)));
