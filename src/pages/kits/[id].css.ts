// A kit's stylesheet for other projects: Google Fonts, then the kit. Link it or copy it.
import type { APIRoute } from "astro";
import { exportCss, kits } from "../../lib/kits";

export const getStaticPaths = () => [...kits.keys()].map((id) => ({ params: { id } }));
export const GET: APIRoute = ({ params }) => new Response(exportCss(kits.get(params.id!)!), { headers: { "content-type": "text/css; charset=utf-8" } });
