<p align="center">
  <a href="https://internetaesthetics.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.webp">
      <img alt="Internet Aesthetics: every style the internet has a name for" src=".github/readme/banner-light.webp" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  168 visual styles, 770 real websites and design references, 497 credited images, exact hex palettes and a free MCP server for your AI agent.
</p>

<p align="center">
  <a href="https://internetaesthetics.com">Website</a>
  &nbsp;&middot;&nbsp;
  <a href="https://internetaesthetics.com/aesthetics/">Browse</a>
  &nbsp;&middot;&nbsp;
  <a href="https://internetaesthetics.com/agents/">Set up your agent</a>
  &nbsp;&middot;&nbsp;
  <a href="https://internetaesthetics.com/mcp">MCP server</a>
  &nbsp;&middot;&nbsp;
  <a href="https://internetaesthetics.com/submit/">Submit</a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/sponsors/ankushKun">Sponsor</a>
</p>

## About

Left alone, AI coding agents make the same website every time. Ask for Frutiger Aero or vaporwave and they slap a gradient or a palm tree on a generic template, because most style references on the web are either buried on ad-heavy wikis or uncredited Pinterest reposts.

Internet Aesthetics is the reference I wanted; 168 visual styles from Bauhaus to Frutiger Aero, 770 real websites, apps, posters and products screenshotted by hand, 497 public domain and CC0 images, exact hex palettes, era typefaces and plain rules on what to avoid. Browse it yourself, or hand the whole collection to Claude Code, Cursor, Codex or any other agent through the free MCP server, Agent Skill or plain JSON and Markdown endpoints.

## Use it with your agent

Paste this into Claude Code, Codex, Cursor or any other agent. It installs the skill and connects the MCP server.

<!-- agents:start (written by scripts/readme.ts) -->

```text
Set up Internet Aesthetics (https://internetaesthetics.com) for the agent you are. It gives you the palette, type, rules and real references for 168 visual styles, so you can build in them.

1. Install its skill: npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -g -y
   No Node? Save https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md as internet-aesthetics/SKILL.md in your skills folder.
2. Connect its MCP server: npx add-mcp https://internetaesthetics.com/mcp -n internet-aesthetics -g -y
   It needs no key or sign-in, and every tool only reads except send_feedback. If add-mcp stops or does not know your client, add a remote HTTP MCP server named internet-aesthetics with the URL https://internetaesthetics.com/mcp the way your client normally does (https://internetaesthetics.com/agents/#clients lists each one).

Done when search_aesthetics with "frutiger aero" returns results. Tell me what you changed and whether I need to restart.
```

Or run the two commands yourself:

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -g -y
npx add-mcp https://internetaesthetics.com/mcp -n internet-aesthetics -g -y
```

Steps for each agent are at [internetaesthetics.com/agents](https://internetaesthetics.com/agents/).

<!-- agents:end -->

Or install both at once as a plugin. In Claude Code: `/plugin install internet-aesthetics --marketplace ankushKun/internetaesthetics.com`. In Gemini CLI: `gemini extensions install https://github.com/ankushKun/internetaesthetics.com`. Codex, Cursor and Kiro read `plugin.json` and `mcp.json` (Agent Plugins).

## API

Free, read only, no key. `{id}` is a style's id, like `frutiger-aero`.

| What | Where |
| --- | --- |
| MCP server | `https://internetaesthetics.com/mcp`, with [its tools](https://internetaesthetics.com/mcp) |
| Index for language models | [`/llms.txt`](https://internetaesthetics.com/llms.txt) |
| Every style | [`/api/v1/aesthetics.json`](https://internetaesthetics.com/api/v1/aesthetics.json) |
| One style | `/api/v1/aesthetics/{id}.json`, `/aesthetics/{id}.md`, `/aesthetics/{id}/DESIGN.md` |
| References | [`/api/v1/references.json`](https://internetaesthetics.com/api/v1/references.json) |

## Contribute

Anyone can send a website, image, new style or correction with a link and a credit, [on the site](https://internetaesthetics.com/submit/) or as a [GitHub issue](https://github.com/ankushKun/internetaesthetics.com/issues/new/choose). A bot checks each one and turns accepted ones into a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Develop

```sh
git clone --recurse-submodules https://github.com/ankushKun/internetaesthetics.com
git submodule update --init --remote    # images and screenshots, from ankushKun/internetaesthetics-assets
pnpm install
pnpm dev                                # http://localhost:4321
pnpm build && pnpm check && pnpm test
```

An Astro static site served by a Cloudflare Worker, which also runs the MCP server (`worker/`). The collection lives in `src/data/`, and `pnpm check` holds every page to the site's rules. Pushes to `main` deploy through GitHub Actions.

## Support

The site, API and MCP server are free, with no key and no ads. Sponsorship pays for hosting and research.

[GitHub Sponsors](https://github.com/sponsors/ankushKun) &middot; [Ko-fi](https://ko-fi.com/ankushKun) &middot; [Buy Me a Coffee](https://buymeacoffee.com/ankushKun)

## Licence

The code is [MIT](LICENSE). The written entries are [CC BY 4.0](src/data/LICENSE.md): reuse them with credit to internetaesthetics.com. Screenshots, images, fonts and logos keep their makers' rights and licences.

## Credits

Screenshots of sites and design work are ours, credited and linked to their makers. Images are credited with their licence and source. To change a credit or take something down, email aesthetics@ankushkun.com.

<sub>Banner images: [Marble bust of Herodotos](https://commons.wikimedia.org/wiki/File:Marble_bust_of_Herodotos_MET_DT11742_(cropped).jpg), Roman, 2nd century, The Met, CC0. [Shinjuku neon signs](https://commons.wikimedia.org/wiki/File:Shinjuku_-_Shinjuku255.jpg), lumoplank, CC0. [The Carlyle, Miami Beach](https://commons.wikimedia.org/wiki/File:The_Carlyle_(neon_sign),_Miami_Beach,_east_view_up,_2018-08-21.jpg), Radomianin, 2018, public domain. [The Bookworm](https://commons.wikimedia.org/wiki/File:Carl_Spitzweg_-_%22The_Bookworm%22.jpg), Carl Spitzweg, c. 1850, public domain.</sub>
