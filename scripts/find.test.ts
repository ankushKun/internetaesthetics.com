// Ranking for the spotlight search. Run: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { index, marks, rank, type Item } from "../src/scripts/find.ts";

// a few real entries, in the collection's popularity order
const look = (name: string, aliases: string[] = [], words = "", more?: string): Item => ({ kind: "look", id: name, name, href: "", sub: "", aliases, words, more });
const items = index([
  look("Frutiger Aero", ["Aero", "Aqua", "Web 2.0"], "glossy glass bubbles 2004 mid 2000s", "water droplets green grass aurora skies windows vista mac os x wii"),
  look("Cottagecore", ["Farmcore"], "linen gingham 2017 late 2010s"),
  look("Liminal Space", ["Backrooms"], "empty hallways 2017"),
  look("Kawaii", [], "pastel cute 1970s"),
  look("Yume Kawaii", [], "pastel dreamy 2010s"),
  look("Metalheart", [], "chrome hearts late 1990s"),
  look("ASCII Art", [], "text characters 1960s"),
  look("Low Poly Art", [], "polygons 1990s"),
  look("Vaporwave", [], "busts palm trees 2011 early 2010s"),
  look("Synthwave", ["Outrun"], "grids sunsets 2010s"),
  look("Mid-Century Modern", [], "teak atomic 1945"),
  look("8-Bit", [], "pixels chiptune 1983 1980s"),
  look("CRT / VHS", [], "scanlines tape 1980"),
  look("PC-98", [], "dithered anime 1982"),
  look("Cyberpunk", [], "neon signs rain 1980s"),
  look("Neobrutalism", [], "thick borders 2019"),
  look("Frutiger Eco", [], "green tech 2020s"),
]);
const top = (q: string, n = 1) => rank(items, q).slice(0, n).map((h) => h.item.name);

test("names match whatever the spacing, hyphens or slashes", () => {
  assert.deepEqual(top("midcentury"), ["Mid-Century Modern"]);
  assert.deepEqual(top("8bit"), ["8-Bit"]);
  assert.deepEqual(top("pc98"), ["PC-98"]);
  assert.deepEqual(top("crt vhs"), ["CRT / VHS"]);
});

test("among names that start with what was typed, the more popular look comes first", () => {
  assert.deepEqual(top("frut", 2), ["Frutiger Aero", "Frutiger Eco"]);
});

test("an exact name beats a longer name that starts the same", () => {
  assert.deepEqual(top("kawaii", 2), ["Kawaii", "Yume Kawaii"]);
});

test("an alias finds its look and says which alias matched", () => {
  const [hit] = rank(items, "web 2.0");
  assert.equal(hit.item.name, "Frutiger Aero");
  assert.equal(hit.alias, "Web 2.0");
  assert.equal(rank(items, "backrooms")[0].alias, "Backrooms");
});

test("a name match carries no alias", () => {
  assert.equal(rank(items, "aero")[0].alias, undefined);
});

test("words in names rank above letters inside other words", () => {
  assert.deepEqual(top("art", 3), ["ASCII Art", "Low Poly Art", "Metalheart"]);
});

test("part of a name still finds it", () => {
  assert.deepEqual(top("wave", 2), ["Vaporwave", "Synthwave"]);
});

test("motifs and eras match at the start of a word", () => {
  assert.deepEqual(top("gingham"), ["Cottagecore"]);
  assert.deepEqual(top("hearts"), ["Metalheart"]);
  assert.deepEqual(top("ink"), []);
});

test("words from the summary and the design references find a look", () => {
  assert.deepEqual(top("vista"), ["Frutiger Aero"]);
  assert.deepEqual(top("glossy vista"), ["Frutiger Aero"]);
});

test("a look's own words rank above a mention in another look's summary", () => {
  assert.deepEqual(top("green", 2), ["Frutiger Eco", "Frutiger Aero"]);
});

test("a decade like 90s finds the 1990s", () => {
  assert.deepEqual(top("90s", 9).sort(), ["Low Poly Art", "Metalheart"]);
});

test("a typo in a name still finds it, below real matches", () => {
  assert.deepEqual(top("frutigr"), ["Frutiger Aero"]);
  assert.deepEqual(top("cotagecore"), ["Cottagecore"]);
  assert.deepEqual(top("liminel space"), ["Liminal Space"]);
  assert.deepEqual(top("vaporwav"), ["Vaporwave"]);
});

test("a real motif match beats a guessed name", () => {
  assert.deepEqual(top("neon", 2), ["Cyberpunk", "Neobrutalism"]);
});

test("short words are not guessed at", () => {
  assert.deepEqual(top("art"), ["ASCII Art"]);
  assert.deepEqual(top("kawai"), ["Kawaii"]);
  assert.deepEqual(top("tam"), []);
});

test("nothing matches nothing", () => {
  assert.deepEqual(rank(items, "zzzz"), []);
  assert.deepEqual(rank(items, "   "), []);
});

test("marks the typed part of a name, across punctuation, at word starts first", () => {
  assert.deepEqual(marks("Mid-Century Modern", "midcentury"), [[0, 11]]);
  assert.deepEqual(marks("Frutiger Aero", "aero"), [[9, 13]]);
  assert.deepEqual(marks("Frutiger Aero", "fru aer"), [[0, 3], [9, 12]]);
  assert.deepEqual(marks("Metalheart", "art"), [[7, 10]]);
  assert.deepEqual(marks("Frutiger Aero", "frutigr"), []);
  assert.deepEqual(marks("Frutiger Aero", ""), []);
});
