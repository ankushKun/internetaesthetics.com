// The identifier's model, loaded only when someone identifies their own image (the samples' results are precomputed).
// MobileCLIP-S0's image half (21 MB, from our own /models/, cached by the browser after the first time) turns the image
// into a vector; the trained weights (172 KB) score it against every style, on the CPU through WebAssembly. Nothing
// leaves the browser.
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from "@huggingface/transformers";
import meta from "../data/identify.json";
import { MODEL, MODEL_ROOT, fromHalf, rank, unit } from "../lib/identify";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = MODEL_ROOT;
// the runtime's CPU build, copied to /ort/<version>/ at build time (scripts/models.mjs); one thread, as the page is not
// cross-origin isolated
// (set on the runtime's own settings object: replacing the object would leave the runtime reading the old one)
const ort = env.backends.onnx as { versions?: { web?: string }; wasm: { wasmPaths?: unknown; numThreads?: number } };
const ortRoot = `/ort/${ort.versions?.web}/`;
ort.wasm.wasmPaths = { mjs: `${ortRoot}ort-wasm-simd-threaded.mjs`, wasm: `${ortRoot}ort-wasm-simd-threaded.wasm` };
ort.wasm.numThreads = 1;

type Loaded = { processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>; model: CLIPVisionModelWithProjection; W: Float32Array; device: string };
let loading: Promise<Loaded> | null = null;

/** Loads once; onProgress gets 0..1 across the files still downloading. */
export const load = (onProgress: (share: number) => void) =>
  (loading ??= (async () => {
    const sizes = new Map<string, [number, number]>();
    const progress_callback = (e: { status: string; file?: string; loaded?: number; total?: number }) => {
      // the model file is nearly all of the download; counting the small config files too reads 100% before it starts
      if (e.status !== "progress" || !e.file?.endsWith(".onnx") || !e.total) return;
      sizes.set(e.file, [e.loaded ?? 0, e.total]);
      let got = 0, all = 0;
      for (const [l, t] of sizes.values()) (got += l), (all += t);
      onProgress(all ? got / all : 0);
    };
    const device = "wasm";
    const [processor, model, W] = await Promise.all([
      AutoProcessor.from_pretrained(MODEL.id, { progress_callback }),
      CLIPVisionModelWithProjection.from_pretrained(MODEL.id, { dtype: MODEL.dtype, device, progress_callback }),
      fetch(meta.weights).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`weights: HTTP ${r.status}`)))).then((b) => fromHalf(new Uint16Array(b))),
    ]);
    return { processor, model, W, device };
  })().catch((e) => {
    loading = null; // a failed load can be tried again
    throw e;
  }));

/** The five best styles for an image URL (blob or same-origin), as [style id, probability]. */
export const classify = async (url: string) => {
  const { processor, model, W } = await loading!;
  const { image_embeds } = await model(await processor(await RawImage.fromURL(url)));
  return rank(W, meta.dim, unit(image_embeds.data as Float32Array), meta.scale, 5).map(([j, p]) => [meta.styles[j], p] as [string, number]);
};

export const device = async () => (await loading!).device;
