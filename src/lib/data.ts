// The collection, read once at build time. Everything a page needs is derived here so pages stay templates.
import type { ImageMetadata } from "astro";
import aesthetics from "../data/aesthetics.json";
import families from "../data/families.json";
import pairs from "../data/pairs.json";
import trending from "../data/trending.json";
import refs from "../data/refs.json";
import covers from "../data/covers.json";
import sky from "../data/sky.json";
import displayFonts from "../data/display-fonts.json";
import inspiration from "../data/inspiration.json";

export type Aesthetic = (typeof aesthetics)[number];
export type Family = (typeof families)[number];
export type Ref = (typeof refs)[number];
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
};

export const SITE = "https://internetaesthetics.com";
export const NAME = "Internet Aesthetics";
export const REPO = "https://github.com/ankushKun/internetaesthetics.com";
/** Ways to support the guide, in the order shown. The same accounts are in .github/FUNDING.yml. */
export const SUPPORT = [
  { id: "github_sponsors", name: "github sponsors", href: "https://github.com/sponsors/ankushKun" },
  { id: "ko_fi", name: "ko-fi", href: "https://ko-fi.com/ankushKun" },
  { id: "buy_me_a_coffee", name: "buy me a coffee", href: "https://buymeacoffee.com/ankushKun" },
] as const;
export const UPDATED = "2026-12-11";
export const UPDATED_LABEL = "11 december 2026";

const images = import.meta.glob<{ default: ImageMetadata }>("../assets/{refs,shots}/*.{jpg,png,webp}", { eager: true });
const find = (dir: string, file: string) => {
  const m = images[`../assets/${dir}/${file}`];
  if (!m) throw new Error(`missing image ${dir}/${file}`);
  return m.default;
};
export const image = (file: string) => find("refs", file);
export const shotImage = (file: string) => find("shots", file);

export const all: Aesthetic[] = aesthetics;
export const allFamilies: Family[] = families;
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
const refById = new Map(allRefs.map((r) => [r.id, r]));
export const coverOf = (a: Aesthetic) => (coverIds[a.id] ? refById.get(coverIds[a.id]) : undefined);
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
const rank = (a: Aesthetic) => (coverOf(a) ? 10 : 0) + a.popularity;
export const ranked = [...all].sort((x, y) => rank(y) - rank(x) || x.name.localeCompare(y.name));
export const byName = [...all].sort((x, y) => x.name.localeCompare(y.name));
export const byStart = [...all].sort((x, y) => x.start - y.start || x.name.localeCompare(y.name));
export const inFamily = (id: string) => ranked.filter((a) => a.family === id);

export const trendingList = trending.filter((t) => byId.has(t.slug)).map((t) => ({ a: get(t.slug), why: t.why }));

export const pairId = (p: Pair) => `${p.a}-vs-${p.b}`;
export const pairsOf = (a: Aesthetic) => allPairs.filter((p) => p.a === a.id || p.b === a.id);

const fontIds = displayFonts as Record<string, string>;
/** CSS family name for the entry's display face, when a subset was downloaded. */
export const fontOf = (a: Aesthetic) => (fontIds[a.id] ? `d-${a.id}` : null);
export const fontName = (a: Aesthetic) => fontIds[a.id] ?? null;
export const fontStack = (a: Aesthetic) => (fontOf(a) ? `"${fontOf(a)}",var(--sans)` : "var(--sans)");

/** Who named it, when the research recorded a real name. */
export const coinedBy = (a: Aesthetic) => (a.coinedBy && !/^n\/a/i.test(a.coinedBy) && !a.coinedBy.includes("(") ? a.coinedBy : "");

export const url = (a: Aesthetic) => `/aesthetics/${a.id}/`;
export const familyUrl = (f: Family | string) => `/families/${typeof f === "string" ? f : f.id}/`;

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
