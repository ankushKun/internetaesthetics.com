// The model /identify/ runs in the browser, fetched at build time into public/models (gitignored) at a pinned revision
// and checked byte for byte, so every deploy serves the same files. Only the image half ships: the text half and the
// trained weights are made offline by scripts/identify.mjs. Runs before every build; files already there and correct
// are kept. Apple's licence for the weights travels with them, with the attribution its terms ask for.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { MODEL, MODEL_ROOT } from "../src/lib/identify.ts";

const LICENCE = "https://raw.githubusercontent.com/apple/ml-mobileclip/e15d36effd4cd9832b25f5c0063a5b8b279826cd/LICENSE_MODELS";

// sha256 for the model file (its LFS id); git blob sha1 for the small JSON files (what the Hub lists for them)
const FILES = [
  { path: "config.json", git: "26a79793f4d5441683bfb30479bd54c6118c034a" },
  { path: "preprocessor_config.json", git: "277bed5987c4c300a13608aa6901968ad6f0d21c" },
  { path: "onnx/vision_model_fp16.onnx", sha256: "22b1d36ecc6837e8205aee05003440a25e1c1ee0c7e2945dbb9dd597211c59dc" },
];

const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const gitSha1 = (b) => createHash("sha1").update(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b])).digest("hex");
const ok = (f, b) => (f.sha256 ? sha256(b) === f.sha256 : gitSha1(b) === f.git);

const out = new URL(`../public${MODEL_ROOT}${MODEL.id}/`, import.meta.url);
let fetched = 0;
for (const f of FILES) {
  const to = new URL(f.path, out);
  const have = await readFile(to).catch(() => null);
  if (have && ok(f, have)) continue;
  const res = await fetch(`https://huggingface.co/${MODEL.id}/resolve/${MODEL.revision}/${f.path}`);
  if (!res.ok) throw new Error(`model file ${f.path}: HTTP ${res.status}`);
  const body = Buffer.from(await res.arrayBuffer());
  if (!ok(f, body)) throw new Error(`model file ${f.path} does not match its pinned checksum`);
  await mkdir(dirname(to.pathname), { recursive: true });
  await writeFile(to, body);
  fetched++;
}
const licence = new URL("LICENSE.txt", out);
if (!(await readFile(licence).catch(() => null))) {
  const res = await fetch(LICENCE);
  if (!res.ok) throw new Error(`model licence: HTTP ${res.status}`);
  await writeFile(licence, `Apple Machine Learning Research Model is licensed under the Apple Machine Learning Research Model License Agreement.\n\n${await res.text()}`);
}
console.log(`model ${MODEL.id}@${MODEL.revision.slice(0, 7)} ${MODEL.dtype}: ${fetched ? `${fetched} file(s) fetched` : "up to date"}`);

// the model runtime's CPU build (onnxruntime-web, the exact version transformers.js depends on), served from /ort/<version>/;
// the WebGPU build is over Cloudflare's 25 MiB file limit, and this small model runs well enough on the CPU
const transformers = dirname(await realpath(createRequire(import.meta.url).resolve("@huggingface/transformers")));
const ort = join(transformers, "..", "..", "..", "onnxruntime-web");
const ortVersion = JSON.parse(await readFile(join(ort, "package.json"), "utf8")).version;
const ortOut = new URL(`../public/ort/${ortVersion}/`, import.meta.url);
await mkdir(ortOut, { recursive: true });
for (const f of ["ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"]) {
  const to = new URL(f, ortOut);
  if (!(await readFile(to).catch(() => null))) await copyFile(join(ort, "dist", f), to);
}
console.log(`runtime onnxruntime-web ${ortVersion}: /ort/${ortVersion}/`);
