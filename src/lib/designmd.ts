// Each entry as a DESIGN.md (github.com/google-labs-code/design.md, version alpha), the file design agents and
// tools such as shadcn, Stitch and impeccable read. YAML tokens first, then the spec's sections in its order.
// It states only what the entry states; anything with nothing behind it is listed under omitted.
import { SITE, familyById, fontName, inspirationOf, type Aesthetic } from "./data";

const q = (s: string) => JSON.stringify(s); // a JSON string is a valid YAML double-quoted scalar
const list = (xs: string[]) => xs.map((x) => `- ${x}`).join("\n");

export const designMd = (a: Aesthetic) => {
  const face = fontName(a);
  // websites and apps first: most readers of a DESIGN.md are building one
  const web = (k: string) => (k === "website" || k === "app" ? 0 : 1);
  const refs = inspirationOf(a).sort((x, y) => web(x.kind) - web(y.kind));

  const yaml = [
    "version: alpha",
    `name: ${q(a.name)}`,
    `description: ${q(a.summary)}`,
    "colors:",
    ...a.palette.map((h, i) => `  palette-${i + 1}: ${q(h)}`),
    `  primary: "{colors.palette-1}"`,
    ...(face ? ["typography:", "  headline-display:", `    fontFamily: ${q(face)}`] : []),
    "omitted:",
    ...(face ? [] : ["  - section: typography", `    reason: "no free display face recorded yet"`]),
    "  - section: rounded",
    `    reason: "the style does not fix corner radii; take them from the references"`,
    "  - section: spacing",
    `    reason: "the style does not fix a spacing scale; follow the project's"`,
  ].join("\n");

  const sections = [
    `## Overview\n\n${a.summary}\n\n${a.origin}\n\n- Era: ${a.era} (${a.start} to ${a.end})\n- Family: ${familyById.get(a.family)?.name ?? a.family}\n- Full entry: ${SITE}/aesthetics/${a.id}/`,
    `## Colors\n\nThe palette in the entry's order. Keep these hex values; do not drift toward nearby generic tones.\n\n${list(a.palette.map((h, i) => `**palette-${i + 1}:** ${h}`))}`,
    `## Typography\n\n${list([`Seen in the era: ${a.type.join(", ")}`, ...(face ? [`Free display face: ${face}`] : [])])}`,
    ...(a.lighting ? [`## Elevation & Depth\n\nLight: ${a.lighting}.`] : []),
    `## Do's and Don'ts\n\n${list([
      ...a.markers.map((m) => `Do include ${m}`),
      `Do draw on its motifs: ${a.motifs.join(", ")}`,
      ...a.avoid.map((x) => `Don't use ${x}`),
    ])}`,
    ...(refs.length ? [`## References\n\nWork that does the style well, websites first. Study these rather than copying them.\n\n${list(refs.map((r) => `${r.title}, ${r.maker}${r.year ? ` (${r.year})` : ""}, ${r.kind}: ${r.url}${r.look_for ? `. Look for: ${r.look_for}` : ""}`))}`] : []),
  ];

  return `---\n${yaml}\n---\n\n# ${a.name}\n\n${sections.join("\n\n")}\n`;
};
