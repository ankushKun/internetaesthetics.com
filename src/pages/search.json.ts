// Compact index for the spotlight search and the identifier: id, name, era, palette, the words to match,
// aliases on their own (so a result can say which one matched) and the start year.
import type { APIRoute } from "astro";
import { familyById, huesOf, ranked } from "../lib/data";

export const GET: APIRoute = () =>
  Response.json(
    ranked.map((a) => ({
      i: a.id,
      n: a.name,
      e: a.era,
      p: a.palette,
      a: a.aliases,
      y: a.start,
      t: [...a.aliases, familyById.get(a.family)?.name ?? "", a.era, String(a.start), ...a.markers, ...a.motifs, ...a.type, ...huesOf(a)].join(" ").toLowerCase(),
    })),
  );
