// Where each picture lives in the assets submodule (ankushKun/internetaesthetics-assets, mounted at src/assets/media):
//   styles/<family>/<style>/references/<style>-<n>.jpg   our screenshots of real work, from inspiration.json
//   styles/<family>/<style>/images/<id>.jpg              credited images, from refs.json, under the image's first style
//   site/<file>                                          the site's own pictures (the sky, from sky.json)
//   kits/desktop/, kits/mobile/                          previews of the unpublished UI kits
// The site finds pictures by file name, so one in the wrong folder still builds; `pnpm media` (scripts/media.ts) files
// every picture where this says and writes the READMEs that show them with their credits.
import aesthetics from "../data/aesthetics.json" with { type: "json" };

export const MEDIA = "src/assets/media";
const familyOf = new Map(aesthetics.map((a) => [a.id, a.family]));

export const styleDir = (style: string) => {
  const family = familyOf.get(style);
  if (!family) throw new Error(`unknown style ${style}`);
  return `styles/${family}/${style}`;
};
export const referencePath = (s: { shot: string; aesthetic: string }) => `${styleDir(s.aesthetic)}/references/${s.shot}`;
export const imagePath = (r: { file: string; aesthetics: string[] }) => `${styleDir(r.aesthetics[0])}/images/${r.file}`;
export const sitePath = (file: string) => `site/${file}`;
