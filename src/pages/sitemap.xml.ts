import type { APIRoute } from "astro";
import { SITE, UPDATED, all, allFamilies, allPairs, pairId, refsOf } from "../lib/data";
import { refImage } from "../lib/entry";
import { hasPreview, kits } from "../lib/kits";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const GET: APIRoute = async () => {
  const pages: { path: string; images?: string[] }[] = [
    { path: "/" },
    { path: "/aesthetics/" },
    { path: "/aesthetics/timeline/" },
    ...(await Promise.all(all.map(async (a) => ({ path: `/aesthetics/${a.id}/`, images: await Promise.all(refsOf(a).map(async (r) => (await refImage(r)).src)) })))),
    ...allFamilies.map((f) => ({ path: `/families/${f.id}/` })),
    { path: "/compare/" },
    ...allPairs.map((p) => ({ path: `/compare/${pairId(p)}/` })),
    { path: "/kits/" },
    ...[...kits.values()].filter(hasPreview).map((k) => ({ path: `/kits/${k.id}/`, images: [`/kits/${k.id}.jpg`] })),
    { path: "/identify/" },
    { path: "/agents/" },
    { path: "/about/" },
  ];
  const urls = pages
    .map((p) => `<url><loc>${SITE}${p.path}</loc><lastmod>${UPDATED}</lastmod>${(p.images ?? []).map((i) => `<image:image><image:loc>${esc(SITE + i)}</image:loc></image:image>`).join("")}</url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};
