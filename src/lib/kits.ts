// UI kits: one stylesheet per aesthetic with real tokens and a shared component vocabulary, so an agent learns the
// classes once and swaps looks by swapping a stylesheet. A kit lives in src/kits/<id>/: kit.css (everything scoped
// under .ia-<id>) and kit.json (fonts, sample copy for the showcase, notes on applying it). The showcase page, the
// exported CSS, the tokens in each format and the component snippets are all built from those two files.

import { existsSync } from "node:fs";
import { join } from "node:path";

const SITE_URL = "https://internetaesthetics.com";

export type KitMeta = {
  /** Google Fonts families and weights, e.g. { family: "Mulish", weights: "400;600;800" } */
  fonts: { family: string; weights: string }[];
  /** text for the showcase; every kit shows the same parts */
  copy: {
    brand: string;
    nav: [string, string, string];
    cta: string;
    h1: string;
    lede: string;
    primary: string;
    secondary: string;
    window: string;
    label: string;
    value: string;
    check: string;
    badges: string[];
    action: string;
    list: [string, string][];
  };
  /** what an agent must keep to stay in the look; imperative, one line each */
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
      return { id, css, tokens: tokensOf(id, css), ...meta };
    })
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((k) => [k.id, k]),
);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The kit's parts, each a copy-paste snippet. They only work inside an element with the kit's root class. */
export const parts = (k: Kit): { name: string; html: string }[] => {
  const c = k.copy;
  const button = `<button class="ia-btn">${esc(c.secondary)}</button>\n<button class="ia-btn ia-btn--primary">${esc(c.primary)}</button>`;
  const nav = `<nav class="ia-nav">\n  <b class="ia-brand">${esc(c.brand)}</b>\n${c.nav.map((n) => `  <a href="#">${esc(n)}</a>`).join("\n")}\n  <button class="ia-btn ia-btn--primary">${esc(c.cta)}</button>\n</nav>`;
  const hero = `<section class="ia-hero">\n  <h1>${esc(c.h1)}</h1>\n  <p>${esc(c.lede)}</p>\n  <div class="ia-row">\n    <button class="ia-btn ia-btn--primary">${esc(c.primary)}</button>\n    <button class="ia-btn">${esc(c.secondary)}</button>\n  </div>\n</section>`;
  const input = `<label class="ia-field">\n  <span>${esc(c.label)}</span>\n  <input class="ia-input" value="${esc(c.value)}">\n</label>\n<label class="ia-check"><input type="checkbox" checked> ${esc(c.check)}</label>`;
  const badge = c.badges.map((b) => `<span class="ia-badge">${esc(b)}</span>`).join("\n");
  const window = `<div class="ia-window">\n  <div class="ia-window__bar">\n    <span class="ia-window__title">${esc(c.window)}</span>\n    <span class="ia-window__controls"><i></i><i></i><i></i></span>\n  </div>\n  <div class="ia-window__body">\n${indent(input, 4)}\n    <div class="ia-row">\n${indent(badge, 6)}\n    </div>\n    <button class="ia-btn ia-btn--primary">${esc(c.action)}</button>\n  </div>\n</div>`;
  const list = `<ul class="ia-list">\n${c.list.map(([t, m]) => `  <li><b>${esc(t)}</b><span>${esc(m)}</span></li>`).join("\n")}\n</ul>`;
  return [
    { name: "nav", html: nav },
    { name: "hero", html: hero },
    { name: "button", html: button },
    { name: "window", html: window },
    { name: "input", html: input },
    { name: "badge", html: badge },
    { name: "list", html: list },
  ];
};
const indent = (s: string, n: number) => s.split("\n").map((l) => " ".repeat(n) + l).join("\n");

/** The showcase: every part on one screen, the page an agent can open and the source of the preview image. */
export const showcase = (k: Kit) => {
  const p = Object.fromEntries(parts(k).map((x) => [x.name, x.html]));
  return `<div class="ia-${k.id} ia-page">\n${p.nav}\n${p.hero}\n<div class="ia-grid">\n${p.window}\n<div class="ia-panel">\n${p.list}\n</div>\n</div>\n</div>`;
};

const googleFamily = (f: KitMeta["fonts"][number]) => `family=${f.family.replace(/ /g, "+")}:wght@${f.weights}`;
export const googleFonts = (k: Kit) => (k.fonts.length ? `https://fonts.googleapis.com/css2?${k.fonts.map(googleFamily).join("&")}&display=swap` : null);

/** The stylesheet to drop into any project: fonts from Google Fonts, then the kit. */
export const exportCss = (k: Kit) => {
  const fonts = googleFonts(k);
  return `/* ${k.id} UI kit from https://internetaesthetics.com/kits/${k.id}/\n   Put class="ia-${k.id}" on <body> (or any wrapper), then use the ia- classes inside it. */\n${fonts ? `@import url("${fonts}");\n` : ""}\n${k.css.trim()}\n`;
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

/** Everything about a kit an agent needs, for the JSON API and the MCP server. */
export const kitJson = (k: Kit) => ({
  page: `${SITE_URL}/kits/${k.id}/`,
  stylesheet: `${SITE_URL}/kits/${k.id}.css`,
  preview: hasPreview(k) ? `${SITE_URL}/kits/${k.id}.jpg` : null,
  use: `Link the stylesheet (or copy it), put class="ia-${k.id}" on <body> or a wrapper, then use the ia- classes below inside it.`,
  root_class: `ia-${k.id}`,
  fonts: k.fonts.map((f) => f.family),
  notes: k.notes,
  tokens: Object.fromEntries(k.tokens),
  tailwind: tailwind(k),
  components: parts(k),
});
