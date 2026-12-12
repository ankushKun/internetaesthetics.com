// Every UI kit in one file: where its stylesheet and pictures are, its fonts and its contract tokens, so an agent can
// pick a kit by colour, type or mood without fetching each one.
import type { APIRoute } from "astro";
import { UPDATED, byId, familyById } from "../../../lib/data";
import { CONTRACT, kitJson, kits } from "../../../lib/kits";

export const GET: APIRoute = () =>
  Response.json({
    updated: UPDATED,
    count: kits.size,
    kits: [...kits.values()].map((k) => {
      const a = byId.get(k.id), j = kitJson(k);
      return {
        id: k.id,
        name: a?.name ?? k.id,
        family: a ? { id: a.family, name: familyById.get(a.family)?.name ?? "" } : null,
        page: j.page,
        stylesheet: j.stylesheet,
        preview: j.preview,
        preview_mobile: j.preview_mobile,
        root_class: j.root_class,
        fonts: j.fonts,
        tokens: Object.fromEntries(CONTRACT.map((t) => [t, j.tokens[t]])),
      };
    }),
  });
