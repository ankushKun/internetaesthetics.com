// Thumbnails cut from design reference screenshots: src/data/tiles.json names the screenshot and the crop
// (x, y, width, height in screenshot pixels); this writes src/assets/tiles/<id>.jpg. Run with: pnpm tiles
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import sharp from "sharp";
import { MEDIA, referencePath } from "../src/lib/media.ts";

const tiles = JSON.parse(readFileSync("src/data/tiles.json", "utf8"));
const shots = new Map(JSON.parse(readFileSync("src/data/inspiration.json", "utf8")).map((s) => [s.shot, referencePath(s)]));
const out = "src/assets/tiles";
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (!tiles[f.replace(/\.jpg$/, "")]) rmSync(`${out}/${f}`);
for (const [id, { shot, crop }] of Object.entries(tiles)) {
  const [left, top, width, height] = crop;
  await sharp(`${MEDIA}/${shots.get(shot)}`).extract({ left, top, width, height }).resize({ width: Math.min(width, 800) }).jpeg({ quality: 88, mozjpeg: true }).toFile(`${out}/${id}.jpg`);
}
console.log(`${Object.keys(tiles).length} tiles in ${out}`);
