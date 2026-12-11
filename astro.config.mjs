// Static site. Every page reads completely as HTML; the few scripts are small and page-scoped.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://internetaesthetics.com",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
  image: { responsiveStyles: false },
});
