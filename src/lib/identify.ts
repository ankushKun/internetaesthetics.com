// The identifier on /identify/: an image model in the browser (MobileCLIP-S0) turns a picture into a vector, and a
// linear classifier trained on the site's own labelled images (scripts/identify.mjs) scores it against every style.
// Shared by the page, the offline trainer and the tests, so all three read probabilities the same way.

export const MODEL = { id: "Xenova/mobileclip_s0", revision: "757d59c9c6870a76a4b0306f05f5061bca15c39f", dtype: "fp16" } as const;
/** Where the browser finds the model: one path per revision, so it can be cached for good (scripts/models.mjs). */
export const MODEL_ROOT = `/models/${MODEL.revision.slice(0, 7)}/`;
/** The sample images on /identify/ (reference ids); their results are made offline by models that never saw them. */
export const SAMPLES = ["hw-dreamcast-vmu-blue", "aurora-australis-from-orbit", "tanguy-fraude-au-jardin", "the-bookworm", "pink-quilted-satin-slipper-with-bow", "great-hall-shepard-hall"];
/** The classifier's temperature: scores times this go through softmax. */
export const SCALE = 40;

/** What the top probability means to a reader. Thresholds from the trainer's held-out calibration. */
export type Band = "likely" | "maybe" | "unclear";
export const bandOf = (p: number): Band => (p >= 0.5 ? "likely" : p >= 0.2 ? "maybe" : "unclear");

/** The k best styles for one unit-length image vector, as [style index, probability], best first. */
export const rank = (W: Float32Array, dim: number, e: ArrayLike<number>, scale = SCALE, k = 5): [number, number][] => {
  const n = W.length / dim, logits = new Float64Array(n);
  let max = -Infinity;
  for (let j = 0; j < n; j++) {
    let s = 0;
    for (let d = 0; d < dim; d++) s += W[j * dim + d] * e[d];
    logits[j] = s * scale;
    if (logits[j] > max) max = logits[j];
  }
  let z = 0;
  for (let j = 0; j < n; j++) z += logits[j] = Math.exp(logits[j] - max);
  return [...logits].map((v, j): [number, number] => [j, v / z]).sort((a, b) => b[1] - a[1]).slice(0, k);
};

/** Scales a vector to unit length. */
export const unit = (v: ArrayLike<number>) => {
  let s = 0;
  for (let i = 0; i < v.length; i++) s += v[i] * v[i];
  s = Math.sqrt(s) || 1;
  return Float32Array.from(v, (x) => x / s);
};

// the weights file is half precision: half the bytes, and the classifier does not need more
export const toHalf = (f: Float32Array) => {
  const out = new Uint16Array(f.length), view = new DataView(new ArrayBuffer(4));
  for (let i = 0; i < f.length; i++) {
    view.setFloat32(0, f[i]);
    const x = view.getUint32(0), sign = (x >>> 16) & 0x8000, exp = ((x >>> 23) & 0xff) - 127 + 15, man = x & 0x7fffff;
    out[i] = exp <= 0 ? sign : exp >= 31 ? sign | 0x7c00 : sign | (exp << 10) | (man >>> 13);
  }
  return out;
};
export const fromHalf = (h: Uint16Array) => {
  const out = new Float32Array(h.length);
  for (let i = 0; i < h.length; i++) {
    const sign = h[i] & 0x8000 ? -1 : 1, exp = (h[i] >>> 10) & 0x1f, man = h[i] & 0x3ff;
    out[i] = exp === 0 ? sign * 2 ** -14 * (man / 1024) : exp === 31 ? sign * Infinity : sign * 2 ** (exp - 15) * (1 + man / 1024);
  }
  return out;
};

/** The answer in words: the band, never a bare percentage. */
export const verdict = (name: string, p: number) => {
  const n = name.toLowerCase(), b = bandOf(p);
  return b === "likely" ? `likely ${n}` : b === "maybe" ? `could be ${n}` : "no clear match";
};
