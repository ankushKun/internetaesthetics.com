// Static site. Every page reads completely as HTML; the few scripts are small and page-scoped.
// Outside links get target="_blank" in src/middleware.ts, which runs in dev and at build.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://internetaesthetics.com",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
  image: { responsiveStyles: false },
});
