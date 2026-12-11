import type { APIRoute } from "astro";
import { SITE, UPDATED, allPairs, get, pairId } from "../../../lib/data";

// The pairs people mix up, with the editors' notes on telling them apart.
export const GET: APIRoute = () =>
  Response.json({
    updated: UPDATED,
    pairs: allPairs.map((p) => ({
      a: { id: p.a, name: get(p.a).name },
      b: { id: p.b, name: get(p.b).name },
      notes: p.notes,
      url: `${SITE}/compare/${pairId(p)}/`,
    })),
  });
