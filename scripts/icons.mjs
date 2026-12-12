// Every icon file a browser, phone or crawler asks for, drawn from public/favicon.svg (the one mark):
// favicon.ico (16, 32, 48), apple-touch-icon.png (the orb on the page colour, since iOS paints transparency black),
// and the manifest's 192 and 512 icons plus a maskable 512 with the orb inside the safe zone. Run: pnpm icons
import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const pub = new URL("../public/", import.meta.url);
const svg = await readFile(new URL("favicon.svg", pub));
const orb = (size) => sharp(svg, { density: 72 * Math.ceil(size / 64) * 2 }).resize(size, size).png().toBuffer();
const onPage = async (size, scale) => {
  const inner = Math.round(size * scale);
  return sharp({ create: { width: size, height: size, channels: 4, background: "#f3f3f1" } })
    .composite([{ input: await orb(inner), left: Math.round((size - inner) / 2), top: Math.round((size - inner) / 2) }])
    .png()
    .toBuffer();
};

// an .ico is a directory of PNGs: a 6 byte header, a 16 byte entry per image, then the images
const ico = (pngs) => {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(([size, png], i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size % 256, e);
    head.writeUInt8(size % 256, e + 1);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(png.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...pngs.map(([, png]) => png)]);
};

await writeFile(new URL("favicon.ico", pub), ico(await Promise.all([16, 32, 48].map(async (s) => [s, await orb(s)]))));
await writeFile(new URL("apple-touch-icon.png", pub), await onPage(180, 0.78));
await writeFile(new URL("icon-192.png", pub), await orb(192));
await writeFile(new URL("icon-512.png", pub), await orb(512));
await writeFile(new URL("icon-maskable-512.png", pub), await onPage(512, 0.62));
console.log("icons written");
