// Every page of the site, in sitemap order: the one list sitemap.xml and sitemap.md are made from.
import { all, allFamilies, allPairs, pairId } from "./data";

export const pagePaths = () => [
  "/",
  "/aesthetics/",
  "/aesthetics/timeline/",
  ...all.map((a) => `/aesthetics/${a.id}/`),
  ...allFamilies.map((f) => `/aesthetics/${f.id}/`),
  "/compare/",
  ...allPairs.map((p) => `/compare/${pairId(p)}/`),
  "/identify/",
  "/agents/",
  "/mcp/",
  "/submit/",
  "/about/",
  "/privacy/",
];

/** A page's Markdown twin (AEO Spec v1.0): /x/ is /x.md, / is /index.md. */
export const twinOf = (page: string) => (page === "/" ? "/index.md" : page.replace(/\/$/, ".md"));
