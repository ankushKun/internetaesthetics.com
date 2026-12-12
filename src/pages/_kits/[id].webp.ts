// A 720px WebP of each kit's preview for grids, made from public/kits/<id>.jpg at build time.
import type { APIRoute } from "astro";
import sharp from "sharp";
import { join } from "node:path";
import { hasPreview, kits } from "../../lib/kits";

export const getStaticPaths = () => [...kits.values()].filter(hasPreview).map((k) => ({ params: { id: k.id } }));
export const GET: APIRoute = async ({ params }) =>
  new Response(await sharp(join(process.cwd(), "public/kits", `${params.id}.jpg`)).resize(720).webp({ quality: 72 }).toBuffer(), { headers: { "content-type": "image/webp" } });
