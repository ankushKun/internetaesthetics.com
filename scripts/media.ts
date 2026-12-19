// Files every picture in the assets submodule where src/lib/media.ts says it belongs, then writes the READMEs that show
// each family and style with its pictures and their credits. Pictures are found by file name anywhere outside kits/,
// so a new one can be dropped in any folder first. Pictures nothing uses are listed, never deleted.
// Run after adding or moving pictures, or after editing credits: pnpm media (the submissions bot runs it too).
import { readdirSync, readFileSync, renameSync, rmdirSync, mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { MEDIA, imagePath, referencePath, sitePath, styleDir } from "../src/lib/media.ts";

type Style = { id: string; name: string; family: string };
type Family = { id: string; name: string; note: string };
type Ref = { id: string; file: string; title: string; by: string; year?: string; licence: string; source: string; aesthetics: string[] };
type Shot = { aesthetic: string; title: string; maker: string; year?: string; url: string; shot: string };
const data = <T>(f: string): T => JSON.parse(readFileSync(`src/data/${f}`, "utf8"));
const styles = data<Style[]>("aesthetics.json"), families = data<Family[]>("families.json");
const refs = data<Ref[]>("refs.json"), shots = data<Shot[]>("inspiration.json"), sky = data<Ref>("sky.json");
const SITE = "https://internetaesthetics.com", MAIN = "https://github.com/ankushKun/internetaesthetics.com";

// 1. file every picture where it belongs
const PICTURE = /\.(jpe?g|png|webp)$/i;
const walk = (dir: string): string[] =>
  readdirSync(join(MEDIA, dir), { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return dir === "" && e.name === "kits" ? [] : walk(p);
    return PICTURE.test(e.name) ? [p] : [];
  });
const onDisk = new Map<string, string>();
for (const p of walk("")) {
  const name = basename(p);
  if (onDisk.has(name)) throw new Error(`two pictures named ${name}: ${onDisk.get(name)} and ${p}`);
  onDisk.set(name, p);
}
const wanted = new Map<string, string>([...shots.map((s): [string, string] => [s.shot, referencePath(s)]), ...refs.map((r): [string, string] => [r.file, imagePath(r)]), [sky.file, sitePath(sky.file)]]);
let moved = 0;
for (const [name, to] of wanted) {
  const from = onDisk.get(name);
  if (!from) throw new Error(`missing picture ${name}, which belongs at ${to}`);
  if (from === to) continue;
  mkdirSync(join(MEDIA, dirname(to)), { recursive: true });
  renameSync(join(MEDIA, from), join(MEDIA, to));
  moved++;
}
const unused = [...onDisk.keys()].filter((n) => !wanted.has(n)).map((n) => onDisk.get(n));

// 2. write the READMEs
const cell = (s = "") => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const text = (s: string) => cell(s).replace(/([[\]])/g, "\\$1");
const thumb = (src: string, alt: string) => `<img src="${encodeURI(src)}" width="220" alt="${alt.replace(/"/g, "&quot;")}">`;
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const shotsOf = (id: string) => shots.filter((s) => s.aesthetic === id);
const refsOf = (id: string) => refs.filter((r) => r.aesthetics.includes(id));
const byName = (a: Style, b: Style) => a.name.localeCompare(b.name);
const written = new Set<string>();
const put = (path: string, body: string) => {
  writeFileSync(join(MEDIA, path), `${body.trim()}\n`);
  written.add(path);
};
const TOP = `<!-- written by pnpm media in ${MAIN}; edit the data there, not this file -->`;

for (const a of styles) {
  const dir = styleDir(a.id), own = shotsOf(a.id), imgs = refsOf(a.id), fam = families.find((f) => f.id === a.family)!;
  const lines = [TOP, `# ${a.name}`, "", `[${a.name} on internetaesthetics.com](${SITE}/aesthetics/${a.id}/), in [${fam.name}](../).`];
  if (own.length)
    lines.push("", "## References", "", "Our screenshots of real work in this style, credited to the people who made it.", "", "| | Work | Made by | Year |", "| --- | --- | --- | --- |",
      ...own.map((s) => `| ${thumb(relative(dir, referencePath(s)), s.title)} | [${text(s.title)}](${s.url}) | ${cell(s.maker)} | ${cell(s.year)} |`));
  if (imgs.length)
    lines.push("", "## Images", "", "Each keeps its own licence: credit the maker and link the source when you use one.", "", "| | Image | By | Year | Licence |", "| --- | --- | --- | --- | --- |",
      ...imgs.map((r) => `| ${thumb(relative(dir, imagePath(r)), r.title)} | [${text(r.title)}](${r.source}) | ${cell(r.by)} | ${cell(r.year)} | ${cell(r.licence)} |`));
  put(`${dir}/README.md`, lines.join("\n"));
}

for (const f of families) {
  const list = styles.filter((a) => a.family === f.id).sort(byName);
  put(`styles/${f.id}/README.md`, [TOP, `# ${f.name}`, "", f.note, "", ...list.map((a) => `- [${a.name}](${a.id}/): ${count(shotsOf(a.id).length, "reference")}, ${count(refsOf(a.id).length, "image")}`)].join("\n"));
}

put("README.md", [
  TOP,
  "# Images for Internet Aesthetics",
  "",
  `The pictures behind [internetaesthetics.com](${SITE}), kept here so the main repository stays small. This is a submodule of [ankushKun/internetaesthetics.com](${MAIN}), mounted at \`src/assets/media\`. Star, report and contribute there.`,
  "",
  "Screenshots show other people's work and images keep their own licences, so nothing here is licensed by us. Every style's folder shows its pictures with their credits. To change a credit or take something down, email aesthetics@ankushkun.com.",
  "",
  "## Layout",
  "",
  "```text",
  "styles/<family>/<style>/references/   our screenshots of real work in the style",
  "styles/<family>/<style>/images/       credited images, kept under the first style that uses them",
  "site/                                 the site's own pictures",
  "kits/desktop/  kits/mobile/           previews of the unpublished UI kits",
  "```",
  "",
  "## Families",
  "",
  `${styles.length} styles in ${families.length} families, with ${shots.length} references and ${refs.length} images.`,
  "",
  ...families.map((f) => `- [${f.name}](styles/${f.id}/): ${count(styles.filter((a) => a.family === f.id).length, "style")}`),
].join("\n"));

// a style or family that is gone leaves no README behind; folders emptied by the moves go too
const prune = (dir: string): boolean => {
  let empty = true;
  for (const e of readdirSync(join(MEDIA, dir), { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (dir === "" && (e.name === "kits" || e.name === "site")) { empty = false; continue; }
      if (prune(p)) rmdirSync(join(MEDIA, p));
      else empty = false;
    } else if (e.name === "README.md" && dir.startsWith("styles") && !written.has(p)) rmSync(join(MEDIA, p));
    else empty = false;
  }
  return empty;
};
if (existsSync(join(MEDIA, "styles"))) prune("");

console.log(`${wanted.size} pictures in place (${moved} moved), ${written.size} READMEs written`);
if (unused.length) console.log(`not used by any entry, left where they are:\n  ${unused.join("\n  ")}`);
