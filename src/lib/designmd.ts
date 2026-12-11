// Each entry as a DESIGN.md (github.com/google-labs-code/design.md, version alpha), the file design agents and
// tools such as shadcn, Stitch and impeccable read. YAML tokens first, then the spec's sections in its order.
// It states only what the entry or its UI kit states; anything with nothing behind it is listed under omitted.
import { SITE, familyById, fontName, inspirationOf, type Aesthetic } from "./data";
import { kitJson, kits } from "./kits";

const q = (s: string) => JSON.stringify(s); // a JSON string is a valid YAML double-quoted scalar
const list = (xs: string[]) => xs.map((x) => `- ${x}`).join("\n");
const firstFamily = (stack: string) => stack.split(",")[0].trim().replace(/^"|"$/g, "");
const isHex = (v: string) => /^#[0-9a-f]{3,8}$/i.test(v);
const radiusName = (t: string) => ({ "--ia-radius": "md", "--ia-radius-pill": "full" })[t] ?? t.replace(/^--ia-radius-/, "");

export const designMd = (a: Aesthetic) => {
  const k = kits.get(a.id);
  const kit = k && kitJson(k);
  const face = fontName(a);
  const kitColors = k ? k.tokens.filter(([, v]) => isHex(v)).map(([t, v]) => [t.replace(/^--ia-/, ""), v] as const) : [];
  const radii = k ? k.tokens.filter(([t]) => t.startsWith("--ia-radius")).map(([t, v]) => [radiusName(t), v] as const) : [];
  const fonts = k ? k.tokens.filter(([t]) => t.startsWith("--ia-font")).map(([t, v]) => [t.replace(/^--ia-font-/, ""), firstFamily(v)] as const) : [];
  const refs = inspirationOf(a);

  const yaml = [
    "version: alpha",
    `name: ${q(a.name)}`,
    `description: ${q(a.summary)}`,
    "colors:",
    ...a.palette.map((h, i) => `  palette-${i + 1}: ${q(h)}`),
    `  primary: "{colors.palette-1}"`,
    ...(kitColors.length ? ["  kit:", ...kitColors.map(([n, v]) => `    ${n}: ${q(v)}`)] : []),
    ...(face || fonts.length
      ? ["typography:", ...(face ? ["  headline-display:", `    fontFamily: ${q(face)}`] : []), ...fonts.map(([n, f]) => `  kit-${n}:\n    fontFamily: ${q(f)}`)]
      : []),
    ...(radii.length ? ["rounded:", ...radii.map(([n, v]) => `  ${n}: ${v}`)] : []),
    "omitted:",
    ...(face || fonts.length ? [] : ["  - section: typography", `    reason: "no free display face recorded yet"`]),
    ...(radii.length ? [] : ["  - section: rounded", `    reason: "corner radii are defined only for looks with a UI kit"`]),
    "  - section: spacing",
    `    reason: "the look does not fix a spacing scale; follow the project's"`,
  ].join("\n");

  const sections = [
    `## Overview\n\n${a.summary}\n\n${a.origin}\n\n- Era: ${a.era} (${a.start} to ${a.end})\n- Family: ${familyById.get(a.family)?.name ?? a.family}\n- Full entry: ${SITE}/aesthetics/${a.id}/`,
    `## Colors\n\nThe palette in the entry's order. Keep these hex values; do not drift toward nearby generic tones.\n\n${list(a.palette.map((h, i) => `**palette-${i + 1}:** ${h}`))}${
      kitColors.length ? `\n\nThe UI kit's roles:\n\n${list(kitColors.map(([n, v]) => `**kit.${n}:** ${v}`))}` : ""
    }`,
    `## Typography\n\n${list([`Seen in the era: ${a.type.join(", ")}`, ...(face ? [`Free display face: ${face}`] : []), ...fonts.map(([n, f]) => `UI kit ${n}: ${f}`)])}`,
    ...(a.lighting ? [`## Elevation & Depth\n\nLight: ${a.lighting}.`] : []),
    ...(radii.length ? [`## Shapes\n\n${list(radii.map(([n, v]) => `**${n}:** ${v}`))}`] : []),
    ...(kit
      ? [
          `## Components\n\nA ready UI kit. ${kit.use}\n\n- Stylesheet: ${kit.stylesheet}\n- Live page: ${kit.page}${kit.preview ? `\n- Preview: ${kit.preview}` : ""}\n\n${kit.components
            .map((c) => `### ${c.name}\n\n\`\`\`html\n${c.html}\n\`\`\``)
            .join("\n\n")}`,
        ]
      : []),
    `## Do's and Don'ts\n\n${list([
      ...a.markers.map((m) => `Do include ${m}`),
      `Do draw on its motifs: ${a.motifs.join(", ")}`,
      ...(kit ? kit.notes.map((n) => `Do: ${n}`) : []),
      ...a.avoid.map((x) => `Don't use ${x}`),
    ])}`,
    ...(refs.length ? [`## References\n\nWork that does the look well. Study these rather than copying them.\n\n${list(refs.map((r) => `${r.title}, ${r.maker}${r.year ? ` (${r.year})` : ""}: ${r.url}${r.look_for ? `. Look for: ${r.look_for}` : ""}`))}`] : []),
  ];

  return `---\n${yaml}\n---\n\n# ${a.name}\n\n${sections.join("\n\n")}\n`;
};
