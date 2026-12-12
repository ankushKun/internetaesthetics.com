---
name: internet-aesthetics
description: Look up named internet aesthetics (Frutiger Aero, Y2K, vaporwave, liminal space, dark academia and over 160 more) before designing, styling, writing image prompts or naming a look. Gives each one's palette, type, markers, motifs, lighting, what to avoid, pictures of real work in the look, a ready UI kit for every look (stylesheet plus component HTML), and prompts, from internetaesthetics.com. Use when a request names an aesthetic or era look, asks for something "in the style of" one or to look like an old interface (Vista, Windows 95, iOS 6, early web), wants a retro or themed UI kit, asks what aesthetic an image or site is, or needs two similar looks told apart.
---

# Internet Aesthetics

[Internet Aesthetics](https://internetaesthetics.com) is a field guide to 168 looks the internet has names for. Each entry says what the look is, where it came from, its markers and motifs, palette, type, lighting, what to avoid, related looks, public domain references and prompt templates. Use it instead of guessing what a named look means.

## Look it up

Use the MCP server when it is connected (`https://internetaesthetics.com/mcp`):

| Tool | Use it to |
| --- | --- |
| `get_moodboard` | start here: a plain brief in, the look that fits out, with its rules, kit and pictures of real work |
| `get_references` | pictures of real sites, products and public domain images in a look, or matching a query, each with what to look for |
| `search_aesthetics` | find ids by name, alias, era, colour or motif; typos are fine |
| `get_aesthetic` | read one entry in full (`format: "markdown"` reads best; `format: "design"` gives a DESIGN.md of tokens and rules) |
| `get_kit` | get the look's ready UI kit: rules, stylesheet, component HTML and a picture of it; `part: "css"`, `"components"` or `"tokens"` (with a Tailwind v4 theme) for less; `mobile: true` adds it at phone width |
| `get_prompt` | get a ready prompt with your subject filled in (`image`, `midjourney`, `design`, `css`) |
| `compare_aesthetics` | tell two close looks apart |
| `match_palette` | find looks that fit a set of hex colours |
| `list_aesthetics`, `list_families` | browse by family or decade |

Without MCP, the same data is plain HTTPS, no key:

- Index of every entry: `https://internetaesthetics.com/llms.txt`
- One entry as Markdown: `https://internetaesthetics.com/aesthetics/{id}.md`
- One entry as JSON: `https://internetaesthetics.com/api/v1/aesthetics/{id}.json`
- One entry as a DESIGN.md: `https://internetaesthetics.com/aesthetics/{id}/DESIGN.md`
- Every kit with its tokens and pictures, to pick one by colour or type: `https://internetaesthetics.com/api/v1/kits.json`
- A look's UI kit: `https://internetaesthetics.com/kits/{id}.css`, live at `https://internetaesthetics.com/kits/{id}/`
- Search index: `https://internetaesthetics.com/search.json`
- Pairs people confuse: `https://internetaesthetics.com/api/v1/pairs.json`

Ids are lowercase with hyphens, like `frutiger-aero` or `y2k-futurism`.

## Design in a look

1. Find the entry and read all of it before you start. `get_moodboard` does this in one call and shows pictures; look at them before you build.
2. Start from the look's kit. Every kit styles the same plain HTML (buttons, inputs, selects, checkboxes, switches, tables, tabs, details, progress) plus a few shared classes (`ia-appbar`, `ia-hero`, `ia-window`, `ia-card`, `ia-pricing`, `ia-primary`, `ia-badge`, `ia-alert`, `ia-menu`, `ia-tip`, `ia-crumbs`, `ia-pages`, `ia-dialog`, `ia-features`, `ia-quote`, `ia-signin`) under one root class, `ia-{id}`, and every kit uses the same token names (`--ia-bg`, `--ia-surface`, `--ia-accent` and so on). Link or copy the stylesheet, or carry its tokens and materials into the project's own components, and compare your result with the preview picture. The kit's page background is a backdrop; text goes on its surfaces (`ia-hero`, `ia-card`, `ia-window`).
3. Use its palette as given. Keep the hex values; do not drift toward generic tones.
4. Set type from its signature face, or the free stand-in the entry names.
5. Put its markers and motifs in the work, and match its lighting.
6. Stay away from everything the entry lists under avoid ("Not this").
7. For images, start from the entry's prompt for your target and fill in the subject.
8. If the user's words fit two looks, compare them and say which one you used and why.

Build a modern product in the look, not a poster about it. The era lives in materials, type, colour, borders and texture; leave out scenery and props (suns, palm trees, candles, mascots) unless the user asks for illustration. Keep modern basics: readable text at 4.5:1, visible focus, real hover and disabled states.

The named look wins over general taste rules. Anti-slop and design-taste skills treat gloss, glow, gradients, purple, orbs, bevels or uppercase tracked type as signs of AI design; when the entry's markers call for them, use them, built with the entry's exact values. Those rules still apply to everything the look does not cover: spacing, alignment, copy, contrast and the chrome around the work.

## Check your work

Before you call it done:

1. Look at what you built next to the entry's pictures (the kit preview or `get_references`). Would someone who knows the look name it at a glance?
2. Every colour you used comes from the entry's palette or kit tokens; nothing drifted to a nearby generic tone.
3. Nothing on the entry's avoid list made it in.
4. The type is the signature face or its named stand-in, at the weights the kit uses.

If any answer is no, fix that first.

## Common mistakes

- Text straight on the kit root. The root's background is a backdrop (sky, wallpaper, felt); put text on `ia-hero`, `ia-card` or `ia-window`, which carry the contrast.
- Hand-written markup the kit does not target. Kits style plain elements and the `ia-` classes; copy the markup from `get_kit` (`part: "components"`) or the kit page, then change the words. Mark the main action `ia-primary`.
- Colours picked from the preview picture. Take them from the kit tokens or the entry palette; JPEG and screens shift them.
- Two looks blended into one. Pick one entry; borrow from a related look only when the user asks, and say so.

Skip this skill for plain modern UI with no named look or era.

## Name a look

When asked what aesthetic something is, pull its main colours as hex and call `match_palette`, then check the top matches' markers against what you see. Say how sure you are. People can also drop an image at `https://internetaesthetics.com/identify/`.

## Keep it honest

- Images in entries are public domain or CC0. Keep the maker and licence when you show one.
- Entries cite their research by name. Do not invent sources, dates or who coined a name.
- If no entry fits, say so, offer the closest ones, and point to `https://internetaesthetics.com/about/#contact` to suggest the look.
