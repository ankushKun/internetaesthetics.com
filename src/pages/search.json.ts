// Compact index for the spotlight search and the identifier: id, name, era, palette, a small thumbnail of the entry's
// picture, the words to match, aliases on their own (so a result can say which one matched), the start year, and the
// words of the summary and the design references that the rest leaves out (s), which rank lower.
import type { APIRoute } from "astro";
import { getImage } from "astro:assets";
import { familyById, huesOf, inspirationOf, pictureOf, ranked } from "../lib/data";
import { norm } from "../scripts/find";

const COMMON = new Set("the and for with from into that this its was are but than".split(" "));
const more = (a: (typeof ranked)[number], t: string) => {
  const have = new Set(norm(t).split(" "));
  const words = norm([a.summary, ...inspirationOf(a).map((r) => r.title)].join(" ")).split(" ");
  return [...new Set(words)].filter((w) => w.length > 2 && !COMMON.has(w) && !have.has(w)).join(" ");
};

const thumb = async (a: (typeof ranked)[number]) => {
  const src = pictureOf(a);
  return src && (await getImage({ src, width: 96, height: 72, fit: "cover", format: "webp", quality: 60 })).src;
};

export const GET: APIRoute = async () =>
  Response.json(
    await Promise.all(ranked.map(async (a) => {
      const t = [...a.aliases, familyById.get(a.family)?.name ?? "", a.era, String(a.start), ...a.markers, ...a.motifs, ...a.type, ...huesOf(a)].join(" ").toLowerCase();
      return { i: a.id, n: a.name, e: a.era, p: a.palette, m: await thumb(a), a: a.aliases, y: a.start, t, s: more(a, `${a.name} ${t}`) };
    })),
  );
