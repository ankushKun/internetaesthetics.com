// Every page with its Markdown twin, for agents (the AEO Spec's sitemap.md): the twin is the same page in Markdown.
import type { APIRoute } from "astro";
import { SITE, UPDATED } from "../lib/data";
import { pagePaths, twinOf } from "../lib/pages";

export const GET: APIRoute = () =>
  new Response(`# Internet Aesthetics: every page\n\nEach page and its Markdown twin. Last reviewed ${UPDATED}.\n\n${pagePaths().map((p) => `- ${SITE}${p} ([Markdown](${SITE}${twinOf(p)}))`).join("\n")}\n`, {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
