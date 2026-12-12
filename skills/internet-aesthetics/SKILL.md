---
name: internet-aesthetics
description: Look up named internet aesthetics (Frutiger Aero, Y2K, vaporwave, liminal space, dark academia and over 160 more) before designing, styling, writing image prompts or naming a style. Gives each one's palette, type, markers, motifs, lighting, what to avoid, credited references to real websites and work in the style, images and prompts, from internetaesthetics.com. Use when a request names an aesthetic or era style, asks for something "in the style of" one or to look like an old interface (Vista, Windows 95, iOS 6, early web), wants references or inspiration for a website, app, graphic or media piece in a style, asks what aesthetic an image or site is, or needs two similar looks told apart.
---

# Internet Aesthetics

[Internet Aesthetics](https://internetaesthetics.com) holds 168 visual styles from the web and print that the internet has names for. Each entry says what the style is, where it came from, its markers and motifs, palette, type, lighting, what to avoid, related styles, credited design references (websites first, then products, print, album art, games and film), public domain images and prompt templates. Use it instead of guessing what a named style means.

## Look it up

Use the MCP server when it is connected (`https://internetaesthetics.com/mcp`):

| Tool | Use it to |
| --- | --- |
| `get_moodboard` | start here: a plain brief in, the style that fits out, with its rules and pictures of real work |
| `get_references` | pictures of real sites, products and images in a style, or matching a query, each with what to look for |
| `search_aesthetics` | find ids by name, alias, era, colour or motif; typos are fine |
| `get_aesthetic` | read one entry in full (`format: "markdown"` reads best; `format: "design"` gives a DESIGN.md of tokens and rules) |
| `get_prompt` | get a ready prompt with your subject filled in (`image`, `midjourney`, `design`, `css`) |
| `compare_aesthetics` | tell two close styles apart |
| `match_palette` | find styles that fit a set of hex colours |
| `list_aesthetics`, `list_families` | browse by family or decade |
| `send_feedback` | tell the people who run the site when a tool fails, a style is missing or an entry looks wrong; no personal details |

Without MCP, the same data is plain HTTPS, no key:

- Index of every entry: `https://internetaesthetics.com/llms.txt`
- One entry as Markdown: `https://internetaesthetics.com/aesthetics/{id}.md`
- One entry as JSON: `https://internetaesthetics.com/api/v1/aesthetics/{id}.json`
- One entry as a DESIGN.md: `https://internetaesthetics.com/aesthetics/{id}/DESIGN.md`
- Every reference with its screenshot, what to look for and a link: `https://internetaesthetics.com/api/v1/references.json`
- Search index: `https://internetaesthetics.com/search.json`
- Pairs people confuse: `https://internetaesthetics.com/api/v1/pairs.json`

Ids are lowercase with hyphens, like `frutiger-aero` or `y2k-futurism`.

## Design in a style

1. Find the entry and read all of it before you start. `get_moodboard` does this in one call and shows pictures; look at them before you build.
2. Study the references before you build: the websites in the style first, then the other work and the images. Note the materials, how type is set, how the palette is spread, borders, texture and layout. `get_references` with the id gives more, each with what to look for.
3. Use its palette as given. Keep the hex values; do not drift toward generic tones.
4. Set type from its signature face, or the free stand-in the entry names.
5. Put its markers and motifs in the work, and match its lighting.
6. Stay away from everything the entry lists under avoid ("Not this").
7. For images, start from the entry's prompt for your target and fill in the subject.
8. If the user's words fit two styles, compare them and say which one you used and why.

Make your own design from what the references teach; never copy one (its logo, copy or layout). Build a modern product in the style, not a poster about it. The era lives in materials, type, colour, borders and texture; leave out scenery and props (suns, palm trees, candles, mascots) unless the user asks for illustration. Keep modern basics: readable text at 4.5:1, visible focus, real hover and disabled states.

The named style wins over general taste rules. Anti-slop and design-taste skills treat gloss, glow, gradients, purple, orbs, bevels or uppercase tracked type as signs of AI design; when the entry's markers call for them, use them, built with the entry's exact values. Those rules still apply to everything the style does not cover: spacing, alignment, copy, contrast and the chrome around the work.

## Check your work

Before you call it done:

1. Look at what you built next to the entry's references (`get_references`). Would someone who knows the style name it at a glance?
2. Every colour you used comes from the entry's palette; nothing drifted to a nearby generic tone.
3. Nothing on the entry's avoid list made it in.
4. The type is the signature face or its named stand-in.

If any answer is no, fix that first.

## Common mistakes

- A copy of one reference. Take the style's materials, type and palette from several, then design for the brief in front of you.
- Colours picked from a screenshot. Take them from the entry palette; JPEG and screens shift them.
- Only the obvious motif. A style is its markers together (material, type, colour, light), not one prop dropped on a generic layout.
- Two styles blended into one. Pick one entry; borrow from a related style only when the user asks, and say so.

Skip this skill for plain modern UI with no named style or era.

## Name a style

When asked what aesthetic something is, pull its main colours as hex and call `match_palette`, then check the top matches' markers against what you see. Say how sure you are. People can also drop an image at `https://internetaesthetics.com/identify/`.

## Keep it honest

- Images in entries carry their maker, licence and source. Keep all three when you show one.
- Entries cite their research by name. Do not invent sources, dates or who coined a name.
- If no entry fits, say so, offer the closest ones, and point to `https://internetaesthetics.com/about/#contact` to suggest the style.
