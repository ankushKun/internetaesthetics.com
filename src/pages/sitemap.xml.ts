import type { APIRoute } from "astro";
import { SITE, UPDATED, all, refsOf } from "../lib/data";
import { pagePaths } from "../lib/pages";
import { refImage } from "../lib/entry";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const GET: APIRoute = async () => {
  // a style page lists its reference images too
  const images = new Map(await Promise.all(all.map(async (a) => [`/aesthetics/${a.id}/`, await Promise.all(refsOf(a).map(async (r) => (await refImage(r)).src))] as const)));
  const pages = pagePaths().map((path) => ({ path, images: images.get(path) }));
  const urls = pages
    .map((p) => `<url><loc>${SITE}${p.path}</loc><lastmod>${UPDATED}</lastmod>${(p.images ?? []).map((i) => `<image:image><image:loc>${esc(SITE + i)}</image:loc></image:image>`).join("")}</url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};
