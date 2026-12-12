// Static site. Every page reads completely as HTML; the few scripts are small and page-scoped.
// Outside links get target="_blank" in src/middleware.ts, which runs in dev and at build.
import { defineConfig } from "astro/config";

// The identifier's model runtime (onnxruntime-web, inside @huggingface/transformers) names its WebAssembly files with
// new URL("…wasm", import.meta.url), which Vite copies into the build. The WebGPU one is 26 MB, over Cloudflare's 25 MiB
// file limit, and the page never uses it: src/scripts/identify-model.ts points the runtime at the CPU build that
// scripts/models.mjs copies to /ort/. So those references resolve against the page instead and nothing is copied.
const noBundledWasm = {
  name: "no-bundled-ort-wasm",
  enforce: "pre",
  transform(code, id) {
    if (!/onnxruntime-web|@huggingface[\\/]transformers/.test(id) || !code.includes("ort-wasm-simd-threaded")) return null;
    return code.replace(/new URL\((["'`])(ort-wasm-simd-threaded[\w.]*\.wasm)\1,\s*import\.meta\.url\)/g, "new URL($1$2$1, self.location.href)");
  },
};

export default defineConfig({
  site: "https://internetaesthetics.com",
  // /x and /x/ are the same page: the dev server serves both, and Cloudflare (auto-trailing-slash) redirects /x to /x/.
  // Canonical URLs and every link keep the slash.
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
  image: { responsiveStyles: false },
  vite: { plugins: [noBundledWasm] },
});
