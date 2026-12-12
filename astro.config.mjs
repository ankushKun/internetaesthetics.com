// Static site. Every page reads completely as HTML; the few scripts are small and page-scoped.
import { defineConfig } from "astro/config";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const SITE = "https://internetaesthetics.com";

// Links that leave the site open in a new tab, so the guide stays open behind them.
const externalLinksInNewTab = {
  name: "external-links-new-tab",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const pages = (await readdir(root, { recursive: true })).filter((f) => f.endsWith(".html"));
      for (const page of pages) {
        const file = `${root}/${page}`;
        const html = await readFile(file, "utf8");
        const out = html.replace(/<a\b[^>]*>/g, (tag) => {
          const href = tag.match(/\shref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/);
          const url = href && (href[1] ?? href[2] ?? href[3]);
          if (!url || !/^https?:\/\//i.test(url) || url.startsWith(SITE) || /\starget=/i.test(tag)) return tag;
          const rel = tag.match(/\srel=(?:"([^"]*)"|'([^']*)')/);
          if (rel) {
            const values = (rel[1] ?? rel[2]).split(/\s+/).filter(Boolean);
            if (!values.includes("noopener")) values.push("noopener");
            return tag.replace(rel[0], ` rel="${values.join(" ")}" target="_blank"`);
          }
          return tag.replace(/>$/, ' target="_blank" rel="noopener">');
        });
        if (out !== html) await writeFile(file, out);
      }
    },
  },
};

export default defineConfig({
  site: SITE,
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
  image: { responsiveStyles: false },
  integrations: [externalLinksInNewTab],
});
