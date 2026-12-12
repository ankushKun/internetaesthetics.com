import sharp from "sharp";
import type { ImageMetadata } from "astro";
import { pathOf } from "./data";

const made = new Map<string, Promise<string>>();

/** A 12px-wide copy of an image as a data URL (about 110 bytes), shown behind the picture until the picture loads. */
export const preview = (src: ImageMetadata) => {
  const file = pathOf(src);
  if (!file) return undefined;
  if (!made.has(file)) made.set(file, sharp(file).resize(12).webp({ quality: 40 }).toBuffer().then((b) => `data:image/webp;base64,${b.toString("base64")}`));
  return made.get(file);
};
