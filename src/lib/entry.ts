// One entry as the API and the Markdown twins serve it. Pages, JSON and Markdown all read from here.
import { getImage } from "astro:assets";
import { SITE, UPDATED, coinedBy, familyById, fontName, get, image, inspirationOf, comparePairs, pairId, refsOf, shotImage, type Aesthetic, type Inspiration, type Ref } from "./data";
import { DEFAULT_SUBJECT, SUBJECT, TARGETS, filled, prompts } from "./prompts";
import { licenceUrl } from "./seo";

/** A stable full-size copy of a reference, for the API, structured data and share cards. */
export const refImage = async (r: Pick<Ref, "file">) => {
  const src = image(r.file);
  const out = await getImage({ src, width: Math.min(1200, src.width), format: "jpg", quality: 78 });
  return { src: out.src, width: out.attributes.width as number, height: out.attributes.height as number };
};
/** A small copy for agents to look at inline: about 340 tokens for a 640x400 frame. */
export const thumb = async (src: ImageMetadata) => SITE + (await getImage({ src, width: Math.min(640, src.width), format: "jpg", quality: 70 })).src;
/** Our screenshot of a design reference, full size and as a thumbnail. */
export const shotUrls = async (r: Pick<Inspiration, "shot">) => {
  const src = shotImage(r.shot);
  return { screenshot: SITE + (await getImage({ src, width: Math.min(1280, src.width), format: "jpg", quality: 80 })).src, thumb: await thumb(src) };
};
export const shareCard = async (r: Pick<Ref, "file">) => {
  const out = await getImage({ src: image(r.file), width: 1200, height: 630, fit: "cover", format: "jpg", quality: 75 });
  return { src: out.src, width: 1200, height: 630 };
};

/** First sentence when the summary is long, so descriptions fit a results page. */
export const shortSummary = (a: Aesthetic) => {
  if (a.summary.length <= 160) return a.summary;
  const first = a.summary.match(/^.+?[.!?](\s|$)/)?.[0].trim();
  return first && first.length >= 70 ? first : a.summary;
};

export const entry = async (a: Aesthetic) => {
  const refs = await Promise.all(
    refsOf(a).map(async (r) => ({
      title: r.title,
      by: r.by || null,
      year: r.year || null,
      licence: r.licence,
      licence_url: licenceUrl(r),
      source_page: r.source,
      image: SITE + (await refImage(r)).src,
      thumb: await thumb(image(r.file)),
    })),
  );
  return {
    id: a.id,
    name: a.name,
    aliases: a.aliases,
    family: { id: a.family, name: familyById.get(a.family)?.name ?? "" },
    era: { label: a.era, start: a.start, end: a.end },
    summary: a.summary,
    origin: a.origin,
    named_by: coinedBy(a) || null,
    markers: a.markers,
    motifs: a.motifs,
    palette: a.palette,
    type: { seen: a.type, free_display_face: fontName(a) },
    lighting: a.lighting || null,
    avoid: a.avoid,
    related: a.related,
    compare: comparePairs.filter((p) => p.a === a.id || p.b === a.id).map((p) => `${SITE}/compare/${pairId(p)}/`),
    design_references: await Promise.all(inspirationOf(a).map(async (r) => ({ title: r.title, kind: r.kind, maker: r.maker, year: r.year || null, url: r.url, archived: r.archived, look_for: r.look_for, ...(await shotUrls(r)) }))),
    references: refs,
    prompts: Object.fromEntries(TARGETS.map(([k]) => [k, prompts(a)[k]])),
    prompt_subject_placeholder: SUBJECT,
    sources: a.sources,
    confidence: a.confidence,
    url: `${SITE}/aesthetics/${a.id}/`,
    markdown: `${SITE}/aesthetics/${a.id}.md`,
    design_md: `${SITE}/aesthetics/${a.id}/DESIGN.md`,
    updated: UPDATED,
  };
};

const list = (xs: string[]) => xs.map((x) => `- ${x}`).join("\n");

export const markdown = async (a: Aesthetic) => {
  const e = await entry(a);
  const p = prompts(a);
  const related = a.related.map((id) => `- [${get(id).name}](${SITE}/aesthetics/${id}.md)`).join("\n");
  const sites = e.design_references.filter((r) => r.kind === "website" || r.kind === "app");
  const work = e.design_references.filter((r) => r.kind !== "website" && r.kind !== "app");
  const refSection = (title: string, intro: string, rs: typeof sites) =>
    rs.length
      ? `## ${title}\n\n${intro}\n\n${rs.map((r) => `- [${r.title}](${r.url}), ${r.maker}${r.year ? `, ${r.year}` : ""} (${r.kind}${r.archived ? ", Wayback Machine capture" : ""}). Look for: ${r.look_for}. Screenshot: ${r.screenshot}`).join("\n")}\n\n`
      : "";
  return `# ${a.name}

${a.summary}

- Also called: ${a.aliases.join(", ") || "none recorded"}
- Era: ${a.era} (${a.start} to ${a.end})
- Family: ${e.family.name}
${e.named_by ? `- Named by: ${e.named_by}\n` : ""}- Page: ${e.url}
- DESIGN.md: ${e.design_md}
- Last reviewed: ${UPDATED}

## Where it comes from

${a.origin}

## What it looks like

${list(a.markers)}

Motifs: ${a.motifs.join(", ")}.
${a.lighting ? `\nLight: ${a.lighting}.\n` : ""}${a.avoid.length ? `\nNot this: ${a.avoid.join(", ")}.\n` : ""}
${refSection("Websites in the style", `Sites and apps that do ${a.name} well, best first. Credited to their makers; the screenshots are ours.`, sites)}${refSection("Design references", `Products, print, album art, games and film that do ${a.name} well. Credited to their makers.`, work)}## Images

${e.references.length ? `Each credited, with its licence and source.\n\n${e.references.map((r) => `- ${r.title}${r.by ? `, ${r.by}` : ""}${r.year ? `, ${r.year}` : ""}. ${r.licence}. Image: ${r.image}. Source: ${r.source_page}`).join("\n")}` : "None yet."}

## Palette

${list(a.palette)}

## Type

${list(a.type)}
${e.type.free_display_face ? `\nFree stand-in for display type: ${e.type.free_display_face}.\n` : ""}
## Prompts

The subject used here is "${DEFAULT_SUBJECT}". Swap in your own.

${TARGETS.map(([k, n]) => `### ${n}\n\n\`\`\`\n${filled(p[k])}\n\`\`\``).join("\n\n")}
${related ? `\n## Related\n\n${related}\n` : ""}
## Sources

Written in our own words. Research is cited by name only.

${list(a.sources)}
`;
};
