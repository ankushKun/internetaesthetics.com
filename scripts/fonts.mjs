// Downloads the self-hosted fonts into public/fonts. Run once after the data changes: `pnpm fonts`.
// Inter and Geist Mono get the latin subset. Each aesthetic's display face gets only the letters its page shows
// (name, lowercase name, signature typeface, "Aa"), so a display font costs a few kilobytes.
import { readFile, writeFile, mkdir } from "node:fs/promises";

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
console.log("display fonts:", Object.keys(done).length);
