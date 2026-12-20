// The collection, read once at build time. Everything a page needs is derived here so pages stay templates.
import type { ImageMetadata } from "astro";
import aesthetics from "../data/aesthetics.json";
import families from "../data/families.json";
import pairs from "../data/pairs.json";
import trending from "../data/trending.json";
import refs from "../data/refs.json";
import covers from "../data/covers.json";
import tiles from "../data/tiles.json";
import sky from "../data/sky.json";
import displayFonts from "../data/display-fonts.json";
import inspiration from "../data/inspiration.json";

export type Aesthetic = (typeof aesthetics)[number];
export type Family = (typeof families)[number];
/** An image: maker, licence and source; suggested_by credits the person who sent it in. */
export type Ref = (typeof refs)[number] & { suggested_by?: string };
export type Pair = (typeof pairs)[number];
/** A design reference: someone else's work, credited, linked, shown through our own screenshot of its page. */
export type Inspiration = {
  aesthetic: string;
  rank: number;
  title: string;
  kind: string;
  maker: string;
  maker_verified: boolean;
  credit_source: string;
  year: string;
  url: string;
  archived: boolean;
  look_for: string;
  shot: string;
  captured: string;
  /** who sent it in, when they asked to be credited */
  suggested_by?: string;
};

export const SITE = "https://internetaesthetics.com";
export const NAME = "Internet Aesthetics";
export const REPO = "https://github.com/ankushKun/internetaesthetics.com";
/** The one address for credits, takedowns, privacy and security, shown on every page that asks for it. */
export const EMAIL = "aesthetics@ankushkun.com";
/** Ways to support the guide, in the order shown. The same accounts are in .github/FUNDING.yml.
 *  Icons: Simple Icons 16.36.0 (CC0), 24 by 24, drawn on each platform's brand colour. */
/** The community server, linked from the footer and the about page. */
export const DISCORD = { name: "discord", href: "https://discord.gg/EUjPc9M7Nq", color: "#5865f2", ink: "#fff", icon: "M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" };
export const SUPPORT = [
  {
    id: "github_sponsors",
    name: "github sponsors",
    href: "https://github.com/sponsors/ankushKun",
    color: "#ea4aaa",
    ink: "#fff",
    icon: "M17.625 1.499c-2.32 0-4.354 1.203-5.625 3.03-1.271-1.827-3.305-3.03-5.625-3.03C3.129 1.499 0 4.253 0 8.249c0 4.275 3.068 7.847 5.828 10.227a33.14 33.14 0 0 0 5.616 3.876l.028.017.008.003-.001.003c.163.085.342.126.521.125.179.001.358-.041.521-.125l-.001-.003.008-.003.028-.017a33.14 33.14 0 0 0 5.616-3.876C20.932 16.096 24 12.524 24 8.249c0-3.996-3.129-6.75-6.375-6.75zm-.919 15.275a30.766 30.766 0 0 1-4.703 3.316l-.004-.002-.004.002a30.955 30.955 0 0 1-4.703-3.316c-2.677-2.307-5.047-5.298-5.047-8.523 0-2.754 2.121-4.5 4.125-4.5 2.06 0 3.914 1.479 4.544 3.684.143.495.596.797 1.086.796.49.001.943-.302 1.085-.796.63-2.205 2.484-3.684 4.544-3.684 2.004 0 4.125 1.746 4.125 4.5 0 3.225-2.37 6.216-5.048 8.523z",
  },
  {
    id: "ko_fi",
    name: "ko-fi",
    href: "https://ko-fi.com/ankushKun",
    color: "#ff6433",
    ink: "#fff",
    icon: "M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298",
  },
  {
    id: "buy_me_a_coffee",
    name: "buy me a coffee",
    href: "https://buymeacoffee.com/ankushKun",
    color: "#ffdd00",
    ink: "#0a0a0a",
    icon: "M20.216 6.415l-.132-.666c-.119-.598-.388-1.163-1.001-1.379-.197-.069-.42-.098-.57-.241-.152-.143-.196-.366-.231-.572-.065-.378-.125-.756-.192-1.133-.057-.325-.102-.69-.25-.987-.195-.4-.597-.634-.996-.788a5.723 5.723 0 00-.626-.194c-1-.263-2.05-.36-3.077-.416a25.834 25.834 0 00-3.7.062c-.915.083-1.88.184-2.75.5-.318.116-.646.256-.888.501-.297.302-.393.77-.177 1.146.154.267.415.456.692.58.36.162.737.284 1.123.366 1.075.238 2.189.331 3.287.37 1.218.05 2.437.01 3.65-.118.299-.033.598-.073.896-.119.352-.054.578-.513.474-.834-.124-.383-.457-.531-.834-.473-.466.074-.96.108-1.382.146-1.177.08-2.358.082-3.536.006a22.228 22.228 0 01-1.157-.107c-.086-.01-.18-.025-.258-.036-.243-.036-.484-.08-.724-.13-.111-.027-.111-.185 0-.212h.005c.277-.06.557-.108.838-.147h.002c.131-.009.263-.032.394-.048a25.076 25.076 0 013.426-.12c.674.019 1.347.067 2.017.144l.228.031c.267.04.533.088.798.145.392.085.895.113 1.07.542.055.137.08.288.111.431l.319 1.484a.237.237 0 01-.199.284h-.003c-.037.006-.075.01-.112.015a36.704 36.704 0 01-4.743.295 37.059 37.059 0 01-4.699-.304c-.14-.017-.293-.042-.417-.06-.326-.048-.649-.108-.973-.161-.393-.065-.768-.032-1.123.161-.29.16-.527.404-.675.701-.154.316-.199.66-.267 1-.069.34-.176.707-.135 1.056.087.753.613 1.365 1.37 1.502a39.69 39.69 0 0011.343.376.483.483 0 01.535.53l-.071.697-1.018 9.907c-.041.41-.047.832-.125 1.237-.122.637-.553 1.028-1.182 1.171-.577.131-1.165.2-1.756.205-.656.004-1.31-.025-1.966-.022-.699.004-1.556-.06-2.095-.58-.475-.458-.54-1.174-.605-1.793l-.731-7.013-.322-3.094c-.037-.351-.286-.695-.678-.678-.336.015-.718.3-.678.679l.228 2.185.949 9.112c.147 1.344 1.174 2.068 2.446 2.272.742.12 1.503.144 2.257.156.966.016 1.942.053 2.892-.122 1.408-.258 2.465-1.198 2.616-2.657.34-3.332.683-6.663 1.024-9.995l.215-2.087a.484.484 0 01.39-.426c.402-.078.787-.212 1.074-.518.455-.488.546-1.124.385-1.766zm-1.478.772c-.145.137-.363.201-.578.233-2.416.359-4.866.54-7.308.46-1.748-.06-3.477-.254-5.207-.498-.17-.024-.353-.055-.47-.18-.22-.236-.111-.71-.054-.995.052-.26.152-.609.463-.646.484-.057 1.046.148 1.526.22.577.088 1.156.159 1.737.212 2.48.226 5.002.19 7.472-.14.45-.06.899-.13 1.345-.21.399-.072.84-.206 1.08.206.166.281.188.657.162.974a.544.544 0 01-.169.364zm-6.159 3.9c-.862.37-1.84.788-3.109.788a5.884 5.884 0 01-1.569-.217l.877 9.004c.065.78.717 1.38 1.5 1.38 0 0 1.243.065 1.658.065.447 0 1.786-.065 1.786-.065.783 0 1.434-.6 1.499-1.38l.94-9.95a3.996 3.996 0 00-1.322-.238c-.826 0-1.491.284-2.26.613z",
  },
] as const;
export const UPDATED = "2026-12-11";
export const UPDATED_LABEL = "11 december 2026";

// pictures from the assets submodule at src/assets/media (src/lib/media.ts has its layout), found by file name;
// tiles are made here from references
const images = import.meta.glob<{ default: ImageMetadata }>(
  ["../assets/media/styles/*/*/{references,images}/*.{jpg,png,webp}", "../assets/media/site/*.{jpg,png,webp}", "../assets/tiles/*.{jpg,png,webp}"],
  { eager: true },
);
const namedIn = (folder: RegExp) => {
  const out = new Map<string, ImageMetadata>();
  for (const [k, m] of Object.entries(images)) {
    if (!folder.test(k)) continue;
    const file = k.slice(k.lastIndexOf("/") + 1);
    if (out.has(file)) throw new Error(`two pictures named ${file}; run pnpm media`);
    out.set(file, m.default);
  }
  return out;
};
const named = { images: namedIn(/\/(images|site)\//), references: namedIn(/\/references\//), tiles: namedIn(/\/tiles\//) };
const find = (kind: keyof typeof named, file: string) => {
  const m = named[kind].get(file);
  if (!m) throw new Error(`missing picture ${kind}/${file}`);
  return m;
};
/** Where an image sits in the repo, for build-time work on its pixels. */
const paths = new Map(Object.entries(images).map(([k, m]) => [m.default, `src/${k.slice(3)}`]));
export const pathOf = (src: ImageMetadata) => paths.get(src);
export const image = (file: string) => find("images", file);
export const shotImage = (file: string) => find("references", file);
/** An image's licence as a short label, and where it is held; images can carry any licence, always credited. */
export const isFree = (r: Pick<Ref, "licence">) => r.licence === "CC0" || r.licence === "Public domain";
export const licenceLabel = (r: Pick<Ref, "licence">) => (r.licence === "CC0" ? "cc0" : r.licence.toLowerCase());
export const sourceLabel = (r: Pick<Ref, "source">) => {
  const h = new URL(r.source).hostname.replace(/^www\./, "");
  return h === "commons.wikimedia.org" ? "wikimedia commons" : h;
};

export const all: Aesthetic[] = aesthetics;
export const allFamilies: Family[] = families;
// families and entries share /aesthetics/{id}/
for (const f of allFamilies) if (aesthetics.some((a) => a.id === f.id)) throw new Error(`family id ${f.id} is also an entry id`);
export const allRefs: Ref[] = refs;
export const allPairs: Pair[] = pairs.filter((p) => all.some((a) => a.id === p.a) && all.some((a) => a.id === p.b));
export const skyRef = sky;
export const allInspiration = inspiration as Inspiration[];
export const inspirationOf = (a: Aesthetic) => allInspiration.filter((r) => r.aesthetic === a.id).sort((x, y) => x.rank - y.rank);
export const hostOf = (u: string) => {
  const url = new URL(u);
  const wb = url.hostname === "web.archive.org" ? url.pathname.match(/\/web\/\d+[a-z_]*\/(?:https?:\/\/)?([^/]+)/)?.[1] : null;
  return (wb ?? url.hostname).replace(/^www\./, "").replace(/:\d+$/, "");
};

export const byId = new Map(all.map((a) => [a.id, a]));
export const familyById = new Map(allFamilies.map((f) => [f.id, f]));
export const get = (id: string) => {
  const a = byId.get(id);
  if (!a) throw new Error(`unknown aesthetic ${id}`);
  return a;
};

const coverIds = covers as Record<string, string>;
const tileIds = tiles as Record<string, unknown>;
const refById = new Map(allRefs.map((r) => [r.id, r]));
export const coverOf = (a: Aesthetic) => (coverIds[a.id] ? refById.get(coverIds[a.id]) : undefined);
/** The thumbnail cut from a design reference screenshot (scripts/tiles.mjs), when the look has one. */
export const tileOf = (a: Aesthetic) => (tileIds[a.id] ? find("tiles", `${a.id}.jpg`) : undefined);
/** The picture that stands for an entry wherever it appears small: its tile, else its cover reference. */
export const pictureOf = (a: Aesthetic) => tileOf(a) ?? (coverOf(a) && image(coverOf(a)!.file));
/** The entry's public domain references, cover first. */
export const refsOf = (a: Aesthetic) => {
  const c = coverOf(a);
  const rest = allRefs.filter((r) => r.aesthetics.includes(a.id) && r !== c);
  return c ? [c, ...rest] : rest;
};
export const refByFile = (id: string) => {
  const r = refById.get(id);
  if (!r) throw new Error(`unknown reference ${id}`);
  return r;
};

/** Entries with a real image first, then by how often people look for them. */
const rank = (a: Aesthetic) => (tileOf(a) || coverOf(a) ? 10 : 0) + a.popularity;
export const ranked = [...all].sort((x, y) => rank(y) - rank(x) || x.name.localeCompare(y.name));
export const byName = [...all].sort((x, y) => x.name.localeCompare(y.name));
export const byStart = [...all].sort((x, y) => x.start - y.start || x.name.localeCompare(y.name));
export const inFamily = (id: string) => ranked.filter((a) => a.family === id);

export const trendingList = trending.filter((t) => byId.has(t.slug)).map((t) => ({ a: get(t.slug), why: t.why }));

export const pairId = (p: Pair) => `${p.a}-vs-${p.b}`;
export const pairsOf = (a: Aesthetic) => allPairs.filter((p) => p.a === a.id || p.b === a.id);
// every two related styles get a compare page too, in alphabetical order (the Worker sends the other order there);
// only the editors' pairs above carry notes
const pairKey = (a: string, b: string) => [a, b].sort().join(" ");
const edited = new Set(allPairs.map((p) => pairKey(p.a, p.b)));
const relatedKeys = new Set(all.flatMap((a) => a.related.filter((r) => byId.has(r) && r !== a.id).map((r) => pairKey(a.id, r))));
export const comparePairs: Pair[] = [...allPairs, ...[...relatedKeys].filter((k) => !edited.has(k)).map((k) => { const [a, b] = k.split(" "); return { a, b, notes: [] }; })];
export const pairWith = (a: string, b: string) => comparePairs.find((p) => pairKey(p.a, p.b) === pairKey(a, b));

const fontIds = displayFonts as Record<string, string>;
/** CSS family name for the entry's display face, when a subset was downloaded. */
export const fontOf = (a: Aesthetic) => (fontIds[a.id] ? `d-${a.id}` : null);
export const fontName = (a: Aesthetic) => fontIds[a.id] ?? null;
export const fontStack = (a: Aesthetic) => (fontOf(a) ? `"${fontOf(a)}",var(--sans)` : "var(--sans)");

/** Who named it, when the research recorded a real name. */
export const coinedBy = (a: Aesthetic) => (a.coinedBy && !/^(n\/a|pending)/i.test(a.coinedBy) && !a.coinedBy.includes("(") ? a.coinedBy : "");

export const url = (a: Aesthetic) => `/aesthetics/${a.id}/`;
export const familyUrl = (f: Family | string) => `/aesthetics/${typeof f === "string" ? f : f.id}/`;

/* colour helpers, shared by posters, filters and identify */
export const rgb = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
export const lum = (h: string) => {
  const [r, g, b] = rgb(h);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
/** Text colour for a poster: the palette colour furthest from the background, or black or white when none is far enough. */
export const posterInk = (p: string[]) => {
  const bg = (lum(p[0]) + lum(p[1] ?? p[0])) / 2;
  const ink = [...p].sort((x, y) => Math.abs(lum(y) - bg) - Math.abs(lum(x) - bg))[0];
  return Math.abs(lum(ink) - bg) < 0.42 ? (bg > 0.5 ? "#0a0a0a" : "#ffffff") : ink;
};

const hsl = (hex: string) => {
  const [R, G, B] = rgb(hex).map((v) => v / 255);
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B), L = (mx + mn) / 2;
  let H = 0, S = 0;
  if (mx !== mn) {
    const d = mx - mn;
    S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    H = (mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60;
  }
  return [H, S, L];
};
export const HUES: [string, string][] = [
  ["red", "#e0453a"], ["orange", "#ff8a1f"], ["yellow", "#ffd23f"], ["green", "#4caf50"], ["teal", "#2ec4b6"], ["blue", "#2f6bff"],
  ["purple", "#8f5cff"], ["pink", "#ff6fb5"], ["brown", "#8a5a3c"], ["black", "#111111"], ["white", "#f5f5f5"], ["silver", "#b9bec6"],
];
const hueName = (hex: string) => {
  const [H, S, L] = hsl(hex);
  if (L < 0.14) return "black";
  if (L > 0.9 && S < 0.3) return "white";
  if (S < 0.14) return L > 0.55 ? "silver" : "black";
  if (H < 15 || H >= 345) return L < 0.35 ? "brown" : "red";
  if (H < 40) return L < 0.4 ? "brown" : "orange";
  if (H < 65) return "yellow";
  if (H < 160) return "green";
  if (H < 195) return "teal";
  if (H < 255) return "blue";
  if (H < 290) return "purple";
  return "pink";
};
export const huesOf = (a: Aesthetic) => [...new Set(a.palette.map(hueName))];
export const DECADES = [1920, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
export const decadeOf = (a: Aesthetic) => (a.start < 1960 ? 1920 : Math.floor(a.start / 10) * 10);
export const decadeLabel = (d: number) => (d === 1920 ? "before 1960" : `${d}s`);

/** Pretty JSON with short arrays kept on one line, for code samples on the page. */
export const compactJson = (v: unknown) =>
  JSON.stringify(v, null, 2).replace(/\[\n\s+([^[\]{}]*?)\n\s*\]/g, (_, inner: string) => `[${inner.split(/,\n\s*/).join(", ")}]`);
