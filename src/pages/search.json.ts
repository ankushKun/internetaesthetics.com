// Compact index for the spotlight search and the identifier: id, name, era, palette, a small thumbnail of the entry's
// picture, the words to match, aliases on their own (so a result can say which one matched) and the start year.
import type { APIRoute } from "astro";
import { getImage } from "astro:assets";
import { familyById, huesOf, pictureOf, ranked } from "../lib/data";

const thumb = async (a: (typeof ranked)[number]) => {
  const src = pictureOf(a);
  return src && (await getImage({ src, width: 96, height: 72, fit: "cover", format: "webp", quality: 60 })).src;
};

export const GET: APIRoute = async () =>
  Response.json(
    await Promise.all(ranked.map(async (a) => ({
      i: a.id,
      n: a.name,
      e: a.era,
      p: a.palette,
      m: await thumb(a),
      a: a.aliases,
      y: a.start,
      t: [...a.aliases, familyById.get(a.family)?.name ?? "", a.era, String(a.start), ...a.markers, ...a.motifs, ...a.type, ...huesOf(a)].join(" ").toLowerCase(),
    }))),
  );
