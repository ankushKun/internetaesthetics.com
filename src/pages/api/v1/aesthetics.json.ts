import type { APIRoute } from "astro";
import { SITE, UPDATED, familyById, ranked } from "../../../lib/data";
import { kits } from "../../../lib/kits";

export const GET: APIRoute = () =>
  Response.json({
    updated: UPDATED,
    count: ranked.length,
    aesthetics: ranked.map((a) => ({
      id: a.id,
      name: a.name,
      aliases: a.aliases,
      family: { id: a.family, name: familyById.get(a.family)?.name ?? "" },
      era: { label: a.era, start: a.start, end: a.end },
      summary: a.summary,
      palette: a.palette,
      url: `${SITE}/aesthetics/${a.id}/`,
      json: `${SITE}/api/v1/aesthetics/${a.id}.json`,
      markdown: `${SITE}/aesthetics/${a.id}.md`,
      kit: kits.has(a.id) ? `${SITE}/kits/${a.id}/` : null,
    })),
  });
