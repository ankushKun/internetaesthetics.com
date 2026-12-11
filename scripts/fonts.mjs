// Downloads the self-hosted fonts into public/fonts. Run once after the data changes: `pnpm fonts`.
// Inter and Geist Mono get the latin subset. Each aesthetic's display face gets only the letters its page shows
// (name, lowercase name, signature typeface, "Aa"), so a display font costs a few kilobytes.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const root = new URL("../", import.meta.url);
const css = async (q) => (await fetch(`https://fonts.googleapis.com/css2?${q}&display=swap`, { headers: { "user-agent": UA } })).text();
const save = async (url, path) => {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  await writeFile(new URL(path, root), Buffer.from(await res.arrayBuffer()));
};
const latin = (sheet) => {
  const block = sheet.split("/* latin */")[1];
  return block?.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
};

await mkdir(new URL("public/fonts/display/", root), { recursive: true });
await save(latin(await css("family=Inter:wght@400..600")), "public/fonts/inter.woff2");
await save(latin(await css("family=Geist+Mono:wght@400..500")), "public/fonts/geist-mono.woff2");

const aesthetics = JSON.parse(await readFile(new URL("src/data/aesthetics.json", root), "utf8"));
const done = {};
for (const a of aesthetics) {
  if (!a.displayFont) continue;
  const text = [...new Set(`${a.name}${a.name.toLowerCase()}${a.type[0] ?? ""}Aa`)].join("");
  const sheet = await css(`family=${encodeURIComponent(a.displayFont).replace(/%20/g, "+")}&text=${encodeURIComponent(text)}`);
  const url = sheet.match(/url\((https:[^)]+)\)/)?.[1];
  if (!url) { console.warn("no font for", a.id, a.displayFont); continue; }
  await save(url, `public/fonts/display/${a.id}.woff2`);
  done[a.id] = a.displayFont;
}
await writeFile(new URL("src/data/display-fonts.json", root), JSON.stringify(done, null, 1));

// UI kits need whole fonts, not name subsets: the latin subset of every family a kit names, one variable file each
await mkdir(new URL("public/fonts/kits/", root), { recursive: true });
const { readdir, rm } = await import("node:fs/promises");
const families = new Map();
for (const id of (await readdir(new URL("src/kits/", root), { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const raw = await readFile(new URL(`src/kits/${id}/kit.json`, root), "utf8").catch(() => null);
  if (!raw) continue; // a kit still being made
  const kit = JSON.parse(raw);
  // two kits can share a family with different weights: download the union, so neither loses one
  for (const f of kit.fonts) families.set(f.family, [...new Set([...(families.get(f.family)?.split(";") ?? []), ...f.weights.split(";")])].sort((x, y) => +x - +y).join(";"));
}
for (const [family, weights] of families) {
  const w = weights.split(";").map(Number);
  const range = w.length > 1 ? `${Math.min(...w)}..${Math.max(...w)}` : String(w[0]);
  const name = family.toLowerCase().replace(/ /g, "-");
  // a family already on disk keeps the form it has: Google Fonts does not always answer the variable request the
  // same way, and re-deciding on every run flipped files between kits. Only a missing weight is fetched.
  const kitFile = (f) => existsSync(new URL(`public/fonts/kits/${f}.woff2`, root));
  if (kitFile(name)) continue;
  const have = w.filter((n) => kitFile(`${name}-${n}`));
  if (have.length) {
    for (const n of w.filter((n) => !have.includes(n))) {
      const url = latin(await css(`family=${family.replace(/ /g, "+")}:wght@${n}`));
      if (url) await save(url, `public/fonts/kits/${name}-${n}.woff2`);
      else console.warn("no kit font", family, n);
    }
    continue;
  }
  const variable = latin(await css(`family=${family.replace(/ /g, "+")}:wght@${range}`));
  // the old form of a family's files is removed only once the new form is fully saved, so a failed download never
  // leaves a family with no file at all (a network error leaves what was there)
  if (variable || w.length === 1) {
    const url = variable ?? latin(await css(`family=${family.replace(/ /g, "+")}:wght@${weights}`));
    if (!url) { console.warn("no kit font", family); continue; }
    await save(url, `public/fonts/kits/${name}.woff2`);
    for (const n of w) await rm(new URL(`public/fonts/kits/${name}-${n}.woff2`, root), { force: true });
    continue;
  }
  // a static family with several weights: one file per weight, named <family>-<weight>.woff2 (the kit page reads these)
  const urls = await Promise.all(w.map(async (n) => latin(await css(`family=${family.replace(/ /g, "+")}:wght@${n}`))));
  if (urls.some((u) => !u)) { console.warn("no kit font", family, weights); continue; }
  for (const [i, n] of w.entries()) await save(urls[i], `public/fonts/kits/${name}-${n}.woff2`);
  await rm(new URL(`public/fonts/kits/${name}.woff2`, root), { force: true }); // the page would prefer a stale variable copy
}
console.log("kit fonts:", families.size);
console.log("display fonts:", Object.keys(done).length);
