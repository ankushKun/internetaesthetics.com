import type { APIRoute } from "astro";
import { SITE, UPDATED, all, allFamilies, inFamily } from "../lib/data";
import { shortSummary } from "../lib/entry";

export const GET: APIRoute = () => {
  const fams = allFamilies
    .map((f) => `## ${f.name}\n\n${f.note}\n\n${inFamily(f.id).map((a) => `- [${a.name}](${SITE}/aesthetics/${a.id}.md): ${shortSummary(a)}`).join("\n")}`)
    .join("\n\n");
  const body = `# Internet Aesthetics

> A field guide to ${all.length} internet aesthetics, from Frutiger Aero and Y2K to liminal spaces. Each entry gives what the look is, where it came from, its markers, motifs, palette and type, public domain references and prompts for image models and design agents.

Every entry has a Markdown twin (the links below) JSON at ${SITE}/api/v1/aesthetics/{id}.json and a DESIGN.md (tokens and rules in the format design agents read) at ${SITE}/aesthetics/{id}/DESIGN.md. Images are public domain or CC0, credited to their makers. Last reviewed ${UPDATED}.

${fams}

## API

- [Set up an agent](${SITE}/agents/#setup): one prompt that installs the skill and connects the MCP server, with the command for each client
- [Agent Skill](${SITE}/skills/internet-aesthetics/SKILL.md): when to use the guide and how to apply an entry. Install with \`npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics\`
- [MCP server](${SITE}/agents/#mcp): remote MCP at ${SITE}/mcp (Streamable HTTP, no key, read only). Tools: get_moodboard, get_references, search_aesthetics, get_aesthetic, list_aesthetics, list_families, get_kit, get_prompt, match_palette, compare_aesthetics
- [UI kits](${SITE}/kits/): a stylesheet per look that styles plain HTML and a few shared ia- classes under one root class, with the same token names in every kit, at ${SITE}/kits/{id}.css; every entry has one
- [All entries as JSON](${SITE}/api/v1/aesthetics.json): short form of every entry
- [All UI kits as JSON](${SITE}/api/v1/kits.json): every kit with its stylesheet, desktop and phone pictures, fonts and tokens, to pick one by colour or type
- [Families as JSON](${SITE}/api/v1/families.json): the families and the entries in each
- [References as JSON](${SITE}/api/v1/references.json): every visual reference (design work and public domain images) with screenshot and thumbnail URLs
- [Pairs as JSON](${SITE}/api/v1/pairs.json): pairs of aesthetics people confuse, with notes on telling them apart
- [Everything in one file](${SITE}/llms-full.txt): every entry as Markdown

## Optional

- [About and image rights](${SITE}/about/): how entries are written and where images come from
- [Support the guide](${SITE}/about/#support): GitHub Sponsors, Ko-fi or Buy Me a Coffee keep the site, API and MCP server free
- [Compare](${SITE}/compare/): pairs of aesthetics that get confused, and how to tell them apart
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
