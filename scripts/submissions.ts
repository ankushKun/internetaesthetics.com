// The submissions bot, run by .github/workflows/submissions.yml with the gh CLI and GH_TOKEN.
//   node scripts/submissions.ts check <issue>    on open or edit: check the fields and the link, keep one comment up to date
//   node scripts/submissions.ts accept <issue>   on the accepted label: add the entry (our screenshot, or the image), write the PR text
//   node scripts/submissions.ts decline <issue> <label>   on a decline label: say why and close as not planned
// Issue text is untrusted: it is only parsed and fetched, never run.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { FORMS, REPO, isRepost, parseIssue, problems, sameLink, type Form, type Values } from "../src/lib/submit.ts";
import { MEDIA, imagePath, referencePath, styleDir } from "../src/lib/media.ts";

const [cmd, num, extra] = process.argv.slice(2);
const repo = process.env.GITHUB_REPOSITORY ?? REPO;
const gh = (...args: string[]) => execFileSync("gh", args, { encoding: "utf8" });
const data = (f: string) => new URL(`../src/data/${f}`, import.meta.url);
const read = (f: string) => JSON.parse(readFileSync(data(f), "utf8"));
const write = (f: string, v: unknown) => writeFileSync(data(f), JSON.stringify(v, null, 1)); // the files' own format

type Issue = { title: string; body: string; labels: { name: string }[] };
const issue = (): Issue => JSON.parse(gh("issue", "view", num, "--repo", repo, "--json", "title,body,labels"));
const formOf = (i: Issue): Form | undefined => FORMS.find((f) => i.labels.some((l) => l.name === f.label));
const MARK = "<!-- ia-submission-check -->";

/** "" when the link loads; gone: a clear failure (404, 410, no answer); otherwise a note for the reviewer (bot walls, rate limits). */
const loads = async (url: string, image = false): Promise<{ gone?: string; note?: string }> => {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (internetaesthetics.com submissions check)" } });
    if (res.status === 404 || res.status === 410) return { gone: `answered ${res.status}` };
    if (!res.ok) return { note: `answered ${res.status} to the bot, so check it by hand` };
    if (image && !(res.headers.get("content-type") ?? "").startsWith("image/")) return { gone: "is not an image file" };
    return {};
  } catch (e) {
    return { gone: `did not load (${(e as Error).name})` };
  }
};

const check = async () => {
  const i = issue();
  const f = formOf(i);
  if (!f) return;
  const v = parseIssue(f, i.body);
  const looks: { id: string; name: string; aliases: string[] }[] = read("aesthetics.json");
  const wrong = problems(f, v, new Set(looks.map((a) => a.id)));
  const notes: string[] = [];
  const refs: { aesthetic: string; url: string }[] = read("inspiration.json");
  const images: { source: string }[] = read("refs.json");
  if (f.type === "reference" && v.url && !wrong.some((w) => w.startsWith("Link"))) {
    const { gone, note } = await loads(v.url);
    if (gone) wrong.push(`The link ${gone}; an archived copy from web.archive.org works too`);
    if (note) notes.push(`The link ${note}`);
    const dup = refs.find((r) => sameLink(r.url) === sameLink(v.url));
    if (dup) wrong.push(`This link is already in the collection under ${dup.aesthetic}`);
    if (isRepost(v.url)) notes.push("This host usually reposts other people's work; the maker's own page is better if there is one");
    const n = refs.filter((r) => r.aesthetic === v.look).length;
    if (n >= 5) notes.push(`${v.look} already has ${n} references, so this one has to beat the weakest`);
  }
  if (f.type === "image") {
    if (v.image && !wrong.some((w) => w.startsWith("Image link"))) {
      const { gone, note } = await loads(v.image, true);
      if (gone) wrong.push(`The image link ${gone}`);
      if (note) notes.push(`The image link ${note}`);
    }
    if (v.source && !wrong.some((w) => w.startsWith("Source page"))) {
      const { gone, note } = await loads(v.source);
      if (gone) wrong.push(`The source page ${gone}`);
      if (note) notes.push(`The source page ${note}`);
      if (images.some((r) => sameLink(r.source) === sameLink(v.source))) wrong.push("This image is already in the collection");
    }
  }
  if (f.type === "look" && v.name) {
    const k = v.name.trim().toLowerCase();
    const same = looks.find((a) => a.name.toLowerCase() === k || a.aliases.some((x) => x.toLowerCase() === k));
    if (same) wrong.push(`${v.name} is already in the collection as ${same.name} (${same.id})`);
  }
  const body = [
    MARK,
    wrong.length ? "Thanks. A few things need a fix before review; edit the issue and this check runs again:" : "Thanks, the checks pass. It's waiting for review.",
    ...wrong.map((w) => `- ${w}`),
    ...(notes.length ? ["", "Notes for the reviewer:", ...notes.map((n) => `- ${n}`)] : []),
  ].join("\n");
  const comments: { id: number; body: string }[] = JSON.parse(gh("api", `repos/${repo}/issues/${num}/comments`, "--paginate"));
  const mine = comments.find((c) => c.body.startsWith(MARK));
  if (mine) gh("api", "-X", "PATCH", `repos/${repo}/issues/comments/${mine.id}`, "-f", `body=${body}`);
  else gh("issue", "comment", num, "--repo", repo, "--body", body);
  gh("issue", "edit", num, "--repo", repo, "--title", f.title(v), ...(wrong.length ? ["--add-label", "needs-info"] : ["--remove-label", "needs-info"]));
};

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "image";
const today = () => new Date().toISOString().slice(0, 10);

/** Our own screenshot of the page, 1280 by 800 like every other one, from the Chrome on the runner. */
const screenshot = async (url: string, out: string) => {
  const dir = mkdtempSync(join(tmpdir(), "ia-shot-"));
  const png = join(dir, "shot.png");
  execFileSync(process.env.CHROME ?? "google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--window-size=1280,800", "--virtual-time-budget=8000", `--screenshot=${png}`, url], { stdio: "ignore", timeout: 90000 });
  const sharp = (await import("sharp")).default;
  await sharp(png).resize(1280, 800, { fit: "cover", position: "top" }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
};

const accept = async () => {
  const i = issue();
  const f = formOf(i);
  if (!f || (f.type !== "reference" && f.type !== "image")) throw new Error("only references and images are added by the bot");
  const v = parseIssue(f, i.body);
  const looks: { id: string }[] = read("aesthetics.json");
  const wrong = problems(f, v, new Set(looks.map((a) => a.id)));
  if (wrong.length) throw new Error(`the issue still has problems: ${wrong.join("; ")}`);
  const credit = v.credit ? { suggested_by: v.credit } : {};
  let summary: string;
  if (f.type === "reference") {
    const refs: Record<string, unknown>[] = read("inspiration.json");
    const own = refs.filter((r) => r.aesthetic === v.look);
    const dir = join(MEDIA, styleDir(v.look), "references");
    const taken = new Set(existsSync(dir) ? readdirSync(dir) : []);
    let n = own.length + 1;
    while (taken.has(`${v.look}-${n}.jpg`)) n++;
    const shot = `${v.look}-${n}.jpg`;
    const at = referencePath({ shot, aesthetic: v.look });
    mkdirSync(dirname(join(MEDIA, at)), { recursive: true });
    await screenshot(v.url, join(MEDIA, at));
    const entry = { aesthetic: v.look, rank: Math.max(0, ...own.map((r) => Number(r.rank))) + 1, title: v.title, kind: v.kind, maker: v.maker, maker_verified: false, credit_source: v.url, year: v.year, url: v.url, archived: /web\.archive\.org/i.test(v.url), look_for: v.look_for, shot, captured: today(), ...credit };
    const last = refs.findLastIndex((r) => r.aesthetic === v.look);
    refs.splice(last < 0 ? refs.length : last + 1, 0, entry);
    write("inspiration.json", refs);
    summary = `Adds **${v.title}** by ${v.maker} to \`${v.look}\` as a ${v.kind}, with our screenshot [\`${shot}\`](https://github.com/ankushKun/internetaesthetics-assets/blob/main/${at}) in the assets repo.${own.length >= 5 ? `\n\n${v.look} now has ${own.length + 1} references; remove the weakest before merging if this one replaces it.` : ""}`;
  } else {
    const refs: Record<string, unknown>[] = read("refs.json");
    let id = slug(v.title);
    for (let k = 2; refs.some((r) => r.id === id); k++) id = `${slug(v.title)}-${k}`;
    const res = await fetch(v.image, { redirect: "follow", signal: AbortSignal.timeout(30000), headers: { "user-agent": "Mozilla/5.0 (internetaesthetics.com submissions)" } });
    if (!res.ok) throw new Error(`the image answered ${res.status}`);
    const sharp = (await import("sharp")).default;
    const at = imagePath({ file: `${id}.jpg`, aesthetics: [v.look] });
    mkdirSync(dirname(join(MEDIA, at)), { recursive: true });
    await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85, mozjpeg: true }).toFile(join(MEDIA, at));
    refs.push({ id, file: `${id}.jpg`, title: v.title, by: v.maker, year: v.year, licence: v.licence, source: v.source, aesthetics: [v.look], ...credit });
    write("refs.json", refs);
    summary = `Adds the image **${v.title}** by ${v.maker} (${v.licence}) to \`${v.look}\` as [\`${id}.jpg\`](https://github.com/ankushKun/internetaesthetics-assets/blob/main/${at}) in the assets repo, linked to its source page.`;
  }
  const out = process.env.RUNNER_TEMP ?? tmpdir();
  writeFileSync(join(out, "pr-title.txt"), `Add ${f.title(v)}`);
  writeFileSync(join(out, "pr-body.md"), `${summary}\n\nFrom #${num}. Build, check and test ran before this PR opened.\n\nCloses #${num}`);
};

const REASONS: Record<string, string> = {
  "decline: duplicate": "It's already in the collection.",
  "decline: off-style": "It doesn't read as this style at a glance, so we're leaving it out.",
  "decline: not-original": "We only list the maker's own page or the original publication, not reposts.",
  "decline: no-maker": "We couldn't confirm who made it, and everything here needs a credit.",
  "decline: ai-generated": "The collection only shows work made by people.",
  "decline: broken-link": "The link doesn't load and there's no archived copy we can use.",
  "decline: style-full": "This style already has five strong references, and this one doesn't replace any of them.",
};
const decline = () => {
  const reason = REASONS[extra];
  if (!reason) throw new Error(`no reason written for ${extra}`);
  gh("issue", "close", num, "--repo", repo, "--reason", "not planned", "--comment", `Thanks for sending this. ${reason}`);
};

if (!num) throw new Error("usage: node scripts/submissions.ts check|accept|decline <issue> [label]");
if (cmd === "check") await check();
else if (cmd === "accept") await accept();
else if (cmd === "decline") decline();
else throw new Error(`unknown command ${cmd}`);
