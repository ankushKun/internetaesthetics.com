// Static site. Every page reads completely as HTML; the few scripts are small and page-scoped.
// Outside links get target="_blank" in src/middleware.ts, which runs in dev and at build.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://internetaesthetics.com",
  // /x and /x/ are the same page: the dev server serves both, and Cloudflare (auto-trailing-slash) redirects /x to /x/.
  // Canonical URLs and every link keep the slash.
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
  image: { responsiveStyles: false },
});
