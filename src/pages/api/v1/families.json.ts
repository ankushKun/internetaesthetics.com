import type { APIRoute } from "astro";
import { SITE, UPDATED, allFamilies, inFamily } from "../../../lib/data";

export const GET: APIRoute = () =>
  Response.json({
    updated: UPDATED,
    families: allFamilies.map((f) => ({
      id: f.id,
      name: f.name,
      note: f.note,
      url: `${SITE}/aesthetics/${f.id}/`,
      aesthetics: inFamily(f.id).map((a) => ({ id: a.id, name: a.name, json: `${SITE}/api/v1/aesthetics/${a.id}.json` })),
    })),
  });
