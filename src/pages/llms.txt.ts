import type { APIRoute } from "astro";
import { SITE, UPDATED, all, allFamilies, inFamily } from "../lib/data";
import { shortSummary } from "../lib/entry";

export const GET: APIRoute = () => {
  const fams = allFamilies
    .map((f) => `## ${f.name}\n\n${f.note}\n\n${inFamily(f.id).map((a) => `- [${a.name}](${SITE}/aesthetics/${a.id}.md): ${shortSummary(a)}`).join("\n")}`)
    .join("\n\n");
  const body = `# Internet Aesthetics

> ${all.length} named visual styles from the web and print, from Frutiger Aero to Bauhaus, with what an agent needs to design in them: what each style is, where it came from, its palette, type, markers and what to avoid, real websites and work in the style, public domain images and prompts.

Each style is also Markdown (the links below), JSON at ${SITE}/api/v1/aesthetics/{id}.json and a DESIGN.md of tokens and rules at ${SITE}/aesthetics/{id}/DESIGN.md. Last reviewed ${UPDATED}.

${fams}

## API

- [Set up an agent](${SITE}/agents/#setup): one prompt that installs the skill and connects the MCP server, with the command for each client
- [Agent Skill](${SITE}/skills/internet-aesthetics/SKILL.md): when to use the guide and how to apply an entry. Install with \`npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics\`, or with the MCP server as a Claude Code plugin (\`/plugin install internet-aesthetics --marketplace ankushKun/internetaesthetics.com\`) or a Gemini CLI extension (\`gemini extensions install https://github.com/ankushKun/internetaesthetics.com\`)
- [MCP server](${SITE}/mcp/): remote MCP at ${SITE}/mcp (Streamable HTTP, no key; every tool only reads, except send_feedback). Tools: get_moodboard, get_references, search_aesthetics, get_aesthetic, list_aesthetics, list_families, get_prompt, match_palette, compare_aesthetics, send_feedback (tell the people who run the site about a failed tool, a missing style or a wrong entry)
- [Search](${SITE}/.well-known/search?q=glossy%20chrome): natural-language or keyword search over every page, answered in Markdown with sources. GET ${SITE}/.well-known/search?q={query}
- [All entries as JSON](${SITE}/api/v1/aesthetics.json): short form of every entry
- [Families as JSON](${SITE}/api/v1/families.json): the families and the entries in each
- [References as JSON](${SITE}/api/v1/references.json): every visual reference (design work and images) with screenshot and thumbnail URLs
- [Pairs as JSON](${SITE}/api/v1/pairs.json): pairs of aesthetics people confuse, with notes on telling them apart
- [Everything in one file](${SITE}/llms-full.txt): every entry as Markdown
- [Every page as Markdown](${SITE}/sitemap.md): each page with its Markdown twin; any page also answers in Markdown at its own URL with Accept: text/markdown

## Optional

- [About and image rights](${SITE}/about/): how entries are written and where images come from
- [Licence](${SITE}/about/#licence): the writing is CC BY 4.0 (credit internetaesthetics.com), the code MIT; screenshots and images keep their makers' rights and licences
- [Submit](${SITE}/submit/): send a website, image, new style or correction; anything public with a link and a credit
- [Support](${SITE}/about/#support): GitHub Sponsors, Ko-fi or Buy Me a Coffee keep the site, API and MCP server free
- [Compare](${SITE}/compare/): pairs of aesthetics that get confused, and how to tell them apart
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
