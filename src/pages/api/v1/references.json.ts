import type { APIRoute } from "astro";
import { SITE, UPDATED, all, inspirationOf, refsOf } from "../../../lib/data";
import { refImage, shotUrls, thumb } from "../../../lib/entry";
import { image } from "../../../lib/data";
import { licenceUrl } from "../../../lib/seo";

// Every visual reference in one list, for search across looks: design references (other people's work, through our
// screenshot of it) and public domain images. The MCP server's get_references reads this.
export const GET: APIRoute = async () => {
  const design = await Promise.all(
    all.flatMap((a) =>
      inspirationOf(a).map(async (r) => ({
        aesthetic: { id: a.id, name: a.name },
        source: "design",
        title: r.title,
        kind: r.kind,
        maker: r.maker,
        year: r.year || null,
        url: r.url,
        look_for: r.look_for,
        ...(await shotUrls(r)),
      })),
    ),
  );
  const seen = new Set<string>();
  const pd = await Promise.all(
    all.flatMap((a) =>
      refsOf(a)
        .filter((r) => !seen.has(r.file) && seen.add(r.file))
        .map(async (r) => ({
          aesthetic: { id: a.id, name: a.name },
          source: "public domain",
          title: r.title,
          kind: "image",
          maker: r.by || null,
          year: r.year || null,
          url: r.source,
          licence: r.licence,
          licence_url: licenceUrl(r),
          screenshot: SITE + (await refImage(r)).src,
          thumb: await thumb(image(r.file)),
        })),
    ),
  );
  return Response.json({ updated: UPDATED, count: design.length + pd.length, references: [...design, ...pd] });
};
