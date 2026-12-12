// UI kits: one stylesheet per aesthetic over one shared specimen. Every kit styles the same real HTML (native
// buttons, inputs, selects, checkboxes, tables, details, progress) plus a few ia- classes for what HTML has no element
// for (app bar, window, card, badge, alert, menu, tooltip), so an agent learns the markup once and swaps looks by
// swapping a stylesheet. A kit lives in src/kits/<id>/: kit.css (scoped under .ia-<id>, tokens from the contract
// below) and kit.json (fonts and rules). src/kits/specimen.html is the markup; src/kits/base.css the shared structure.
import specimen from "../kits/specimen.html?raw";
import base from "../kits/base.css?raw";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SITE_URL = "https://internetaesthetics.com";

/** Tokens every kit declares on its root, so kits swap cleanly and their exports line up. Kits may add more. */
export const CONTRACT = [
  "--ia-bg", "--ia-surface", "--ia-surface-2", "--ia-text", "--ia-text-muted", "--ia-border",
  "--ia-accent", "--ia-accent-text", "--ia-focus", "--ia-success", "--ia-warning", "--ia-danger",
  "--ia-radius", "--ia-shadow", "--ia-font-body", "--ia-font-display", "--ia-font-mono",
];

export type KitMeta = {
  /** Google Fonts families and the weights the kit uses, e.g. { family: "Mulish", weights: "400;600;800" } */
  fonts: { family: string; weights: string }[];
  /** what an agent must keep to stay in the look; imperative, exact values, one line each */
  notes: string[];
};
export type Kit = KitMeta & { id: string; css: string; tokens: [string, string][] };

const sheets = import.meta.glob<string>("../kits/*/kit.css", { query: "?raw", import: "default", eager: true });
const metas = import.meta.glob<KitMeta>("../kits/*/kit.json", { import: "default", eager: true });
const idOf = (path: string) => path.split("/").at(-2)!;

/** The custom properties declared on the kit's root selector, in order. */
const tokensOf = (id: string, css: string): [string, string][] => {
  const root = css.match(new RegExp(`\\.ia-${id}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  return [...root.matchAll(/(--ia-[\w-]+)\s*:\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim().replace(/\s+/g, " ")]);
};

export const kits = new Map<string, Kit>(
  Object.entries(sheets)
    .map(([path, css]): Kit => {
      const id = idOf(path);
      const meta = metas[path.replace("kit.css", "kit.json")];
      if (!meta) throw new Error(`kit ${id} has no kit.json`);
      const tokens = tokensOf(id, css);
      const missing = CONTRACT.filter((t) => !tokens.some(([k]) => k === t));
      if (missing.length) throw new Error(`kit ${id} is missing contract tokens: ${missing.join(", ")}`);
      return { id, css, tokens, fonts: meta.fonts, notes: meta.notes };
    })
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((k) => [k.id, k]),
);

/** The components, cut from the specimen at its <!-- COMPONENT: name --> markers. The same markup for every kit. */
export const COMPONENTS = [...specimen.matchAll(/<!-- COMPONENT: ([\w-]+) -->\n([\s\S]*?)\n<!-- \/COMPONENT: \1 -->/g)].map(([, name, html]) => ({
  name,
  html: html.replace(/<!-- \/?COMPONENT: [\w-]+ -->\n/g, ""),
}));
export const parts = (_k?: Kit) => COMPONENTS;

/** The specimen inside the kit's root class: the page an agent can open and the source of the preview image. */
export const showcase = (k: Kit) => specimen.replace('<div class="ia-specimen">', `<div class="ia-${k.id} ia-specimen">`).replace(/<!-- \/?COMPONENT: [\w-]+ -->\n/g, "");

/** The kit's full stylesheet: the shared structure, then the kit. */
export const kitCss = (k: Kit) => `${base.replaceAll(".ia-ROOT", `.ia-${k.id}`).trim()}\n\n${k.css.trim()}\n`;

const googleFamily = (f: KitMeta["fonts"][number]) => `family=${f.family.replace(/ /g, "+")}:wght@${f.weights}`;
export const googleFonts = (k: Kit) => (k.fonts.length ? `https://fonts.googleapis.com/css2?${k.fonts.map(googleFamily).join("&")}&display=swap` : null);

/** The stylesheet to drop into any project: fonts from Google Fonts, the shared structure, then the kit. */
export const exportCss = (k: Kit) => {
  const fonts = googleFonts(k);
  return `/* ${k.id} UI kit from https://internetaesthetics.com/kits/${k.id}/\n   Put class="ia-${k.id}" on <body> or a wrapper. It styles plain HTML (buttons, inputs, selects, checkboxes, tables,\n   details, progress) and the ia- classes: ia-appbar, ia-hero, ia-window, ia-card, ia-pricing, ia-primary, ia-badge, ia-alert,
   ia-menu, ia-tip, ia-crumbs, ia-pages, ia-dialog, ia-features, ia-quote, ia-signin. The root's background is a backdrop; put text on ia-hero, ia-card or ia-window. Markup for every part:
   https://internetaesthetics.com/kits/${k.id}/ or get_kit on the MCP server. */\n${fonts ? `@import url("${fonts}");\n` : ""}\n${kitCss(k)}`;
};

/** Tokens for Tailwind v4: an @theme block whose names follow Tailwind's namespaces where one fits. */
export const tailwind = (k: Kit) => {
  const name = (t: string) => {
    const n = t.replace(/^--ia-/, "");
    if (/^font-/.test(n)) return `--font-${n.slice(5)}`;
    if (/^radius/.test(n)) return `--radius-${n.replace(/^radius-?/, "") || "ia"}`;
    if (/^shadow/.test(n)) return `--shadow-${n.replace(/^shadow-?/, "") || "ia"}`;
    if (/^(gloss|gradient|texture|glass|bg-image)/.test(n)) return `--ia-${n}`;
    return `--color-ia-${n}`;
  };
  return `@theme {\n${k.tokens.map(([t, v]) => `  ${name(t)}: ${v};`).join("\n")}\n}`;
};

/** Tokens in the Design Tokens Community Group format. */
export const dtcg = (k: Kit) => {
  const type = (t: string, v: string) =>
    /^--ia-font/.test(t) ? "fontFamily" : /^#|^rgb|^hsl|^oklch/.test(v) ? "color" : /^--ia-radius/.test(t) ? "dimension" : /^--ia-shadow/.test(t) ? "shadow" : undefined;
  return Object.fromEntries(
    k.tokens.map(([t, v]) => {
      const $type = type(t, v);
      return [t.replace(/^--ia-/, ""), { $value: $type === "fontFamily" ? v.split(",").map((s) => s.trim().replace(/^"|"$/g, "")) : v, ...($type && $type !== "shadow" ? { $type } : {}) }];
    }),
  );
};

/** Whether the kit's preview image has been rendered into public/kits/. */
export const hasPreview = (k: Kit) => existsSync(join(process.cwd(), "public/kits", `${k.id}.jpg`));
/** Whether the phone-width capture (390 px wide, WebP) has been rendered into public/kits/mobile/. */
export const hasMobile = (k: Kit) => existsSync(join(process.cwd(), "public/kits/mobile", `${k.id}.webp`));

/** The preview's pixel size, read from its JPEG header, so pages reserve the right space. */
export const previewSize = (k: Kit) => {
  const b = readFileSync(join(process.cwd(), "public/kits", `${k.id}.jpg`));
  for (let i = 2; i < b.length; ) {
    const marker = b[i + 1], len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  return { width: 1200, height: 680 };
};

/** Everything about a kit an agent needs, for the JSON API and the MCP server. */
export const kitJson = (k: Kit) => ({
  page: `${SITE_URL}/kits/${k.id}/`,
  stylesheet: `${SITE_URL}/kits/${k.id}.css`,
  preview: hasPreview(k) ? `${SITE_URL}/kits/${k.id}.jpg` : null,
  preview_mobile: hasMobile(k) ? `${SITE_URL}/kits/mobile/${k.id}.webp` : null,
  use: `Link the stylesheet (or copy it) and put class="ia-${k.id}" on <body> or a wrapper. Inside it, plain HTML is styled: buttons (add ia-primary for the main action), inputs, selects, textareas, checkboxes, radios, switches (role="switch"), ranges, fieldsets, tables, details, progress. Use the component markup below for the app bar, hero, window, card, pricing, badge, alert, menu, tooltip, breadcrumbs, pagination, dialog (the window markup inside <dialog class="ia-dialog">), features grid, testimonial and sign-in. The page background is a backdrop: put text on a surface (ia-hero, ia-card or ia-window), never straight on it.`,
  root_class: `ia-${k.id}`,
  fonts: k.fonts.map((f) => f.family),
  notes: k.notes,
  tokens: Object.fromEntries(k.tokens),
  tailwind: tailwind(k),
  components: parts(k),
});
