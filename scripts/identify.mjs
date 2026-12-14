// Trains the identifier offline: embeds every labelled image on the site (references and website screenshots) and
// each style's text with the pinned MobileCLIP-S0, fits a linear classifier started from the text (so styles with few
// pictures keep their meaning), and measures it with 5 folds so every number comes from images the classifier never
// saw. Writes public/identify/weights-<hash>.bin (half precision, one row per style) and src/data/identify.json
// (styles in row order, the measured accuracy the page shows, and each sample image's held-out results).
// Run after adding styles or images: pnpm identify (about five minutes).
import { AutoProcessor, AutoTokenizer, CLIPTextModelWithProjection, CLIPVisionModelWithProjection, RawImage } from "@huggingface/transformers";
import { createHash } from "node:crypto";
import { readdir, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { MODEL, SAMPLES, SCALE, bandOf, rank, toHalf, unit } from "../src/lib/identify.ts";
import { MEDIA, imagePath, referencePath } from "../src/lib/media.ts";

const root = new URL("../", import.meta.url);
const J = async (f) => JSON.parse(await readFile(new URL(`src/data/${f}`, root), "utf8"));
const [styles, refs, insp] = await Promise.all([J("aesthetics.json"), J("refs.json"), J("inspiration.json")]);
const S = styles.map((a) => a.id), idx = new Map(S.map((s, i) => [s, i])), family = new Map(styles.map((a) => [a.id, a.family]));
const items = [
  ...refs.map((r) => ({ id: r.id, file: new URL(`${MEDIA}/${imagePath(r)}`, root), labels: r.aesthetics })),
  ...insp.map((s) => ({ id: s.shot, file: new URL(`${MEDIA}/${referencePath(s)}`, root), labels: [s.aesthetic] })),
];

const opts = { revision: MODEL.revision, dtype: MODEL.dtype };
const processor = await AutoProcessor.from_pretrained(MODEL.id, opts);
const vision = await CLIPVisionModelWithProjection.from_pretrained(MODEL.id, opts);
const tokenizer = await AutoTokenizer.from_pretrained(MODEL.id, opts);
const text = await CLIPTextModelWithProjection.from_pretrained(MODEL.id, opts);

// each style's text: four phrasings averaged, the starting point for its row
const prompts = (a) => [`a picture in the ${a.name} aesthetic`, `${a.name} aesthetic`, `${a.name}: ${a.markers.slice(0, 2).join(", ")}`, `${a.motifs.slice(0, 4).join(", ")}, ${a.name} style`];
const T = [];
for (const a of styles) {
  const { text_embeds: t } = await text(tokenizer(prompts(a), { padding: "max_length", max_length: 77, truncation: true }));
  const dim = t.dims[1], sum = new Float32Array(dim);
  for (let i = 0; i < t.dims[0]; i++) { const row = unit(t.data.slice(i * dim, (i + 1) * dim)); for (let d = 0; d < dim; d++) sum[d] += row[d]; }
  T.push(unit(sum));
}
const D = T[0].length;
const t0 = performance.now();
for (const it of items) it.e = unit((await vision(await processor(await RawImage.read(it.file.pathname)))).image_embeds.data);
console.log(`embedded ${items.length} images at ${Math.round((performance.now() - t0) / items.length)} ms each`);

// a linear classifier, softmax over styles, pulled back toward the text rows, trained with Adam
const train = (X, Y, iters = 200, lr = 0.01, lambda = 0.02) => {
  const N = T.length, W = T.map((r) => Float32Array.from(r)), m = W.map(() => new Float32Array(D)), v = W.map(() => new Float32Array(D)), logits = new Float32Array(N);
  for (let t = 1; t <= iters; t++) {
    const G = W.map(() => new Float32Array(D));
    for (let i = 0; i < X.length; i++) {
      const x = X[i]; let mx = -Infinity;
      for (let j = 0; j < N; j++) { let s = 0; const w = W[j]; for (let d = 0; d < D; d++) s += w[d] * x[d]; logits[j] = s * SCALE; if (logits[j] > mx) mx = logits[j]; }
      let z = 0; for (let j = 0; j < N; j++) { logits[j] = Math.exp(logits[j] - mx); z += logits[j]; }
      const share = 1 / Y[i].length;
      for (let j = 0; j < N; j++) { const g = ((logits[j] / z) - (Y[i].includes(j) ? share : 0)) * SCALE / X.length; if (Math.abs(g) < 1e-7) continue; for (let d = 0; d < D; d++) G[j][d] += g * x[d]; }
    }
    for (let j = 0; j < N; j++) for (let d = 0; d < D; d++) {
      const g = G[j][d] + lambda * (W[j][d] - T[j][d]);
      m[j][d] = 0.9 * m[j][d] + 0.1 * g; v[j][d] = 0.999 * v[j][d] + 0.001 * g * g;
      W[j][d] -= (lr * (m[j][d] / (1 - 0.9 ** t))) / (Math.sqrt(v[j][d] / (1 - 0.999 ** t)) + 1e-8);
    }
  }
  const flat = new Float32Array(N * D); W.forEach((r, j) => flat.set(r, j * D)); return flat;
};
const Y = (its) => its.map((it) => it.labels.map((l) => idx.get(l)));

// 5 folds: every image is scored by a classifier that never saw it
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const order = items.map((_, i) => i).sort(() => rnd() - 0.5), held = new Array(items.length);
for (let f = 0; f < 5; f++) {
  const test = new Set(order.filter((_, k) => k % 5 === f)), tr = items.filter((_, i) => !test.has(i));
  const W = train(tr.map((it) => it.e), Y(tr));
  for (const i of test) held[i] = rank(W, D, items[i].e, SCALE, S.length);
  console.log(`fold ${f + 1} of 5`);
}
const rows = items.map((it, i) => {
  const r = held[i], pos = Math.min(...it.labels.map((l) => r.findIndex(([j]) => j === idx.get(l)))) + 1;
  return { pos, p: r[0][1], band: bandOf(r[0][1]), fam: it.labels.some((l) => family.get(l) === family.get(S[r[0][0]])) };
});
const share = (rs, f) => Math.round((1000 * rs.filter(f).length) / Math.max(1, rs.length)) / 10;
const bands = Object.fromEntries(["likely", "maybe", "unclear"].map((b) => { const rs = rows.filter((r) => r.band === b); return [b, { share: share(rows, (r) => r.band === b), first: share(rs, (r) => r.pos === 1), top3: share(rs, (r) => r.pos <= 3) }]; }));
const metrics = { images: items.length, first: share(rows, (r) => r.pos === 1), top3: share(rows, (r) => r.pos <= 3), top5: share(rows, (r) => r.pos <= 5), family: share(rows, (r) => r.fam), bands };
console.log(JSON.stringify(metrics));

// what the page could show as samples: credited images the held-out classifier names right and is sure of, best three per family
const fits = new Map();
items.forEach((it, i) => {
  if (i >= refs.length || rows[i].pos !== 1 || rows[i].band !== "likely") return;
  const s = S[held[i][0][0]], f = family.get(s);
  fits.set(f, [...(fits.get(f) ?? []), { p: rows[i].p, text: `${it.id} (${s} ${Math.round(rows[i].p * 100)}%)` }]);
});
for (const [f, c] of fits) console.log(`could be samples, ${f}: ${c.sort((a, b) => b.p - a.p).slice(0, 3).map((x) => x.text).join(", ")}`);
const missed = SAMPLES.filter((id) => { const i = items.findIndex((it) => it.id === id); return i < 0 || rows[i].pos !== 1; });
if (missed.length) console.warn(`samples the page would show wrong: ${missed.join(", ")}`);

// the shipped classifier learns from every image; the samples keep their held-out results
const W = train(items.map((it) => it.e), Y(items));
const bytes = Buffer.from(toHalf(W).buffer), name = `weights-${createHash("sha256").update(bytes).digest("hex").slice(0, 10)}.bin`;
const dir = new URL("public/identify/", root);
await mkdir(dir, { recursive: true });
for (const f of await readdir(dir)) if (f.startsWith("weights-") && f !== name) await rm(new URL(f, dir));
await writeFile(new URL(name, dir), bytes);
const samples = Object.fromEntries(SAMPLES.map((id) => { const i = items.findIndex((it) => it.id === id); return [id, held[i].slice(0, 5).map(([j, p]) => [S[j], Math.round(p * 1000) / 1000])]; }));
await writeFile(new URL("src/data/identify.json", root), JSON.stringify({ model: MODEL, scale: SCALE, dim: D, weights: `/identify/${name}`, styles: S, trained: new Date().toISOString().slice(0, 10), metrics, samples }, null, 1));
console.log(`wrote public/identify/${name} (${bytes.length} bytes) and src/data/identify.json`);
