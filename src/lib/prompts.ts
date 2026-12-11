// Prompts are built from the entry itself, so correcting an entry corrects its prompts.
// SUBJECT marks where the user's subject goes: the page swaps it live, the API and Markdown keep it as {subject}.
import type { Aesthetic } from "./data";
import { fontName } from "./data";

export const SUBJECT = "{subject}";
export const DEFAULT_SUBJECT = "a product launch banner for a note-taking app";
export const TARGETS = [
  ["image", "image models"],
  ["midjourney", "midjourney"],
  ["design", "design.md"],
  ["css", "css"],
] as const;
export type Target = (typeof TARGETS)[number][0];

const ROLES = ["bg", "surface", "primary", "accent", "ink", "muted"];

export const prompts = (a: Aesthetic): Record<Target, string> => {
  const avoid = a.avoid.length ? a.avoid : ["modern flat illustration", "generic gradients", "text artifacts"];
  const face = fontName(a) ?? "Inter";
  return {
    image: `${SUBJECT}, in the ${a.name} aesthetic (${a.era}). ${a.markers.slice(0, 5).join("; ")}. Motifs: ${a.motifs.slice(0, 5).join(", ")}. Colour palette ${a.palette.join(", ")}.${a.lighting ? ` ${a.lighting[0].toUpperCase()}${a.lighting.slice(1)}.` : ""}\nAvoid: ${avoid.join(", ")}.`,
    midjourney: `${SUBJECT}, ${a.name.toLowerCase()} aesthetic, ${a.era}, ${a.motifs.slice(0, 4).join(", ")}, ${a.markers.slice(0, 2).join(", ")}, palette ${a.palette.slice(0, 4).join(" ")} --ar 16:9 --style raw --no ${avoid.slice(0, 3).join(", ")}`,
    design: `# Style pack: ${a.name}\n\nUse this when designing ${SUBJECT} in the ${a.name} aesthetic (${a.era}).\n\n## Feel\n${a.summary}\n\n## Colour tokens\n${a.palette.map((h, i) => `--${ROLES[i] ?? `c${i}`}: ${h};`).join("\n")}\n\n## Type\nDisplay: ${a.type[0] ?? "see references"} (free stand-in: ${face})\nText: ${a.type[1] ?? a.type[0] ?? "a neutral sans"}\n\n## Do\n${a.markers.map((m) => `- ${m}`).join("\n")}\n\n## Avoid\n${avoid.map((m) => `- ${m}`).join("\n")}`,
    css: `/* ${a.name} tokens for ${SUBJECT} */\n:root {\n${a.palette.map((h, i) => `  --${a.id}-${i + 1}: ${h};`).join("\n")}\n  --${a.id}-display: "${face}", system-ui, sans-serif;\n}`,
  };
};

/** Prompt text with a fixed subject, for Markdown twins. */
export const filled = (text: string, subject = DEFAULT_SUBJECT) => text.replaceAll(SUBJECT, subject);
