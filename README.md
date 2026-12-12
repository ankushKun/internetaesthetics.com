<p align="center">
  <a href="https://internetaesthetics.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.webp">
      <img alt="internet aesthetics: every look the internet has a name for" src=".github/readme/banner-light.webp" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://internetaesthetics.com"><b>internetaesthetics.com</b></a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://internetaesthetics.com/aesthetics/">browse</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://internetaesthetics.com/identify/">identify</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://internetaesthetics.com/compare/">compare</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://internetaesthetics.com/agents/">for agents</a>
</p>

<p align="center">
  <a href="https://internetaesthetics.com/agents/#mcp"><img alt="mcp server" src="https://img.shields.io/badge/mcp-internetaesthetics.com%2Fmcp-0a5ce6?style=flat-square&logo=modelcontextprotocol&logoColor=white"></a>
  <a href="skills/internet-aesthetics/SKILL.md"><img alt="agent skill" src="https://img.shields.io/badge/agent_skill-internet--aesthetics-0a5ce6?style=flat-square"></a>
  <a href="https://internetaesthetics.com/llms.txt"><img alt="llms.txt" src="https://img.shields.io/badge/llms.txt-read-0a5ce6?style=flat-square"></a>
  <a href="https://github.com/ankushKun/internetaesthetics.com/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/ankushKun/internetaesthetics.com?style=flat-square&color=0a5ce6"></a>
  <a href="https://github.com/sponsors/ankushKun"><img alt="sponsor" src="https://img.shields.io/github/sponsors/ankushKun?style=flat-square&logo=githubsponsors&color=ea4aaa&label=sponsors"></a>
</p>

A field guide to 168 internet aesthetics, from Frutiger Aero and Y2K to liminal space and dark academia. Every entry says what the look is, where it came from, what marks it, its palette and type, what to avoid, credited references and ready prompts. It is a website for people, and JSON, Markdown, an Agent Skill and an MCP server for agents.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/search-dark.gif">
    <img alt="Searching with command K: typing frutigr finds Frutiger Aero, and enter opens its entry" src=".github/readme/search-light.gif" width="900">
  </picture>
</p>

> **Agents and crawlers:** start at [llms.txt](https://internetaesthetics.com/llms.txt). The MCP server is `https://internetaesthetics.com/mcp`: Streamable HTTP, read only, no key.

## Give your agent the vocabulary

Paste this into Claude Code, Codex, OpenCode, Cursor, Hermes, Grok, Construct or any other agent. It installs the skill and connects the MCP server for itself.

<!-- agents:start (written by scripts/readme.ts) -->

```text
Set up Internet Aesthetics (https://internetaesthetics.com), a field guide to 168 internet aesthetics, for the agent you are:

1. Install its skill: npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -g -y
   No Node? Save https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md as internet-aesthetics/SKILL.md in your skills folder.
2. Connect its MCP server: npx add-mcp https://internetaesthetics.com/mcp -n internet-aesthetics -g -y
   It is read only and needs no key or sign-in. If add-mcp stops or does not know your client, add a remote HTTP MCP server named internet-aesthetics with the URL https://internetaesthetics.com/mcp the way your client normally does (https://internetaesthetics.com/agents/#clients lists each one).

Done when search_aesthetics with "frutiger aero" returns results. Tell me what you changed and whether I need to restart.
```

Or run the two commands yourself:

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -g -y
npx add-mcp https://internetaesthetics.com/mcp -n internet-aesthetics -g -y
```

Or install the server in one click:

<p>
  <a href="https://cursor.com/install-mcp?name=internet-aesthetics&config=eyJ1cmwiOiJodHRwczovL2ludGVybmV0YWVzdGhldGljcy5jb20vbWNwIn0%3D"><img src="https://cursor.com/deeplink/mcp-install-dark.svg" alt="Add to cursor" height="32"></a>
  <a href="https://vscode.dev/redirect/mcp/install?name=internet-aesthetics&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Finternetaesthetics.com%2Fmcp%22%7D"><img src="https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white" alt="Add to vs code" height="32"></a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=internet-aesthetics&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Finternetaesthetics.com%2Fmcp%22%7D&quality=insiders"><img src="https://img.shields.io/badge/VS_Code_Insiders-Install_Server-24bfa5?style=flat-square&logo=visualstudiocode&logoColor=white" alt="Add to vs code insiders" height="32"></a>
  <a href="https://kiro.dev/launch/mcp/add?name=internet-aesthetics&config=%7B%22url%22%3A%22https%3A%2F%2Finternetaesthetics.com%2Fmcp%22%2C%22disabled%22%3Afalse%2C%22autoApprove%22%3A%5B%5D%7D"><img src="https://kiro.dev/images/add-to-kiro.svg" alt="Add to kiro" height="32"></a>
  <a href="https://lmstudio.ai/install-mcp?name=internet-aesthetics&config=eyJ1cmwiOiJodHRwczovL2ludGVybmV0YWVzdGhldGljcy5jb20vbWNwIn0%3D"><img src="https://files.lmstudio.ai/deeplink/mcp-install-light.svg" alt="Add to lm studio" height="32"></a>
  <a href="https://block.github.io/goose/extension?url=https%3A%2F%2Finternetaesthetics.com%2Fmcp&type=streamable_http&id=internet-aesthetics&name=Internet%20Aesthetics&description=Field%20guide%20to%20168%20internet%20aesthetics"><img src="https://block.github.io/goose/img/extension-install-dark.svg" alt="Add to goose" height="32"></a>
</p>

#### terminal agents

<details><summary><b>Claude Code</b></summary>

```sh
claude mcp add --transport http --scope user internet-aesthetics https://internetaesthetics.com/mcp
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a claude-code -g -y
```

</details>

<details><summary><b>Codex</b></summary>

```sh
codex mcp add internet-aesthetics --url https://internetaesthetics.com/mcp
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a codex -g -y
```

</details>

<details><summary><b>OpenCode</b></summary>

```sh
opencode mcp add internet-aesthetics --url https://internetaesthetics.com/mcp --global
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a opencode -g -y
```

</details>

<details><summary><b>Gemini CLI</b></summary>

```sh
gemini mcp add --transport http -s user internet-aesthetics https://internetaesthetics.com/mcp
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a gemini-cli -g -y
```

</details>

<details><summary><b>Antigravity CLI</b></summary>

```sh
agy mcp add internet-aesthetics https://internetaesthetics.com/mcp
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.agents/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Grok Build</b></summary>

```sh
grok mcp add --transport http internet-aesthetics https://internetaesthetics.com/mcp
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a grok -g -y
```

</details>

<details><summary><b>GitHub Copilot CLI</b></summary>

```sh
copilot mcp add --transport http internet-aesthetics https://internetaesthetics.com/mcp
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a github-copilot -g -y
```

</details>

<details><summary><b>Hermes Agent</b></summary>

```sh
hermes mcp add internet-aesthetics --url https://internetaesthetics.com/mcp
hermes skills install ankushKun/internetaesthetics.com/skills/internet-aesthetics
```

</details>

<details><summary><b>Amp</b></summary>

```sh
amp mcp add internet-aesthetics https://internetaesthetics.com/mcp
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a amp -g -y
```

</details>

<details><summary><b>Factory Droid</b></summary>

```sh
droid mcp add internet-aesthetics https://internetaesthetics.com/mcp --type http
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a droid -g -y
```

</details>

<details><summary><b>Devin CLI</b></summary>

```sh
devin mcp add -s user internet-aesthetics https://internetaesthetics.com/mcp
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.agents/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Qwen Code</b></summary>

```sh
qwen mcp add --transport http --scope user internet-aesthetics https://internetaesthetics.com/mcp
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.qwen/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Kiro CLI</b></summary>

```sh
kiro-cli mcp add --name internet-aesthetics --url https://internetaesthetics.com/mcp --scope global
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.kiro/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Augment (Auggie)</b></summary>

```sh
auggie mcp add internet-aesthetics --transport http --url https://internetaesthetics.com/mcp
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.augment/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Cline CLI</b></summary>

```sh
cline mcp add internet-aesthetics https://internetaesthetics.com/mcp --transport http --yes
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.cline/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Goose</b></summary>

To keep it, run goose configure, then Add Extension, Remote Extension (Streamable HTTP).

```sh
goose session --with-streamable-http-extension "https://internetaesthetics.com/mcp"
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a goose -g -y
```

</details>

<details><summary><b>Crush</b></summary>

`crush.json`

```json
{
  "mcp": {
    "internet-aesthetics": {
      "type": "http",
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.config/crush/skills/internet-aesthetics/SKILL.md`.

</details>

#### editors

<details><summary><b>Cursor</b> <sub>(now Grok Build)</sub></summary>

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a cursor -g -y
```

`~/.cursor/mcp.json`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

</details>

<details><summary><b>VS Code with Copilot</b></summary>

```sh
code --add-mcp '{"name":"internet-aesthetics","type":"http","url":"https://internetaesthetics.com/mcp"}'
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a github-copilot -g -y
```

</details>

<details><summary><b>Windsurf</b> <sub>(now Devin Desktop)</sub></summary>

`~/.config/devin/mcp_config.json`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp",
      "transport": "http"
    }
  }
}
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.agents/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Zed</b></summary>

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a zed -g -y
```

`settings.json (zed: open settings file)`

```json
{
  "context_servers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

</details>

<details><summary><b>Cline</b></summary>

`cline_mcp_settings.json (MCP Servers, Configure)`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "type": "streamableHttp",
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.cline/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Roo Code</b></summary>

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a roo -g -y
```

`.roo/mcp.json`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "type": "streamable-http",
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

</details>

<details><summary><b>Kilo Code</b></summary>

`~/.config/kilo/kilo.json`

```json
{
  "mcp": {
    "internet-aesthetics": {
      "type": "remote",
      "url": "https://internetaesthetics.com/mcp",
      "enabled": true
    }
  }
}
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.kilo/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Kiro</b></summary>

`~/.kiro/settings/mcp.json`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

Skill: save [SKILL.md](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) as `~/.kiro/skills/internet-aesthetics/SKILL.md`.

</details>

<details><summary><b>Trae</b></summary>

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a trae -g -y
```

`.trae/mcp.json (turn on Enable Project MCP)`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

</details>

<details><summary><b>Warp</b></summary>

Settings, MCP Servers, + Add, then paste:

```sh
npx skills add ankushKun/internetaesthetics.com --skill internet-aesthetics -a warp -g -y
```

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

</details>

<details><summary><b>LM Studio</b></summary>

`mcp.json (Program, Install, Edit mcp.json)`

```json
{
  "mcpServers": {
    "internet-aesthetics": {
      "url": "https://internetaesthetics.com/mcp"
    }
  }
}
```

</details>

#### chat apps and apis

<details><summary><b>Construct</b></summary>

Apps, then paste https://internetaesthetics.com/mcp and Add. For the skill, add it from the GitHub folder https://github.com/ankushKun/internetaesthetics.com/tree/main/skills/internet-aesthetics.

</details>

<details><summary><b>Claude (claude.ai and Claude Desktop)</b></summary>

Customize, Connectors, Add, Add custom connector. Paste https://internetaesthetics.com/mcp and choose no sign-in.

</details>

<details><summary><b>ChatGPT</b></summary>

Plugins, +, Add custom MCP server. Paste https://internetaesthetics.com/mcp, choose no authentication, then create and install it. Business, Enterprise and Edu plans.

</details>

<details><summary><b>Grok API (xAI)</b></summary>

Pass the server as a tool to the Responses API:

```json
{
  "type": "mcp",
  "server_url": "https://internetaesthetics.com/mcp",
  "server_label": "internet-aesthetics"
}
```

</details>

<!-- agents:end -->

## UI kits

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/kits-dark.webp">
  <img alt="Twelve of the UI kits side by side: the same music app in Frutiger Aero, vaporwave, skeuomorphism, dark academia, Y2K futurism, synthwave, cyberpunk, 8-bit, webcore, cottagecore, Bauhaus and cassette futurism" src=".github/readme/kits-light.webp" width="100%">
</picture>

Every look as one stylesheet, each styling the same plain HTML: buttons, fields, selects, checkboxes, switches, sliders, tables, tabs, windows, cards, heroes, pricing, alerts, menus, tooltips, breadcrumbs, pagination, dialogs, feature grids, testimonials and sign-in forms. The token names are the same in every kit, so switching looks means switching one link.

```html
<link rel="stylesheet" href="https://internetaesthetics.com/kits/frutiger-aero.css">
<body class="ia-frutiger-aero">
```

Browse them at [internetaesthetics.com/kits](https://internetaesthetics.com/kits/). Agents get the stylesheet, the component HTML and a picture of each kit from `get_kit`.

## What's in an entry

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/wall-dark.webp">
    <img alt="Fifteen of the aesthetics as cards, each name set in its own typeface over its own palette" src=".github/readme/wall-light.webp" width="100%">
  </picture>
</p>

- **What it is:** a summary, where it came from, and who named it, when that is known.
- **How to spot it:** markers, motifs and light, plus what it never does.
- **Palette and type:** hex values, the signature typeface and a free stand-in.
- **References:** sites and work that do the look well, credited and linked, and public domain images.
- **Prompts:** for image models, Midjourney, design agents and CSS tokens, built from the entry so they change when it is corrected.

## MCP tools

| Tool | What it does |
| --- | --- |
| `search_aesthetics` | Find looks by name, alias, colour, era or motif. Typos are fine. |
| `get_aesthetic` | One entry in full, as JSON, Markdown or a DESIGN.md. |
| `get_moodboard` | Start here: a plain brief in, the look that fits out, with its rules, UI kit and pictures of real work. |
| `get_references` | Pictures of real work in a look, or matching a query, each with what to look for. |
| `get_kit` | A ready UI kit for a look: stylesheet, component HTML, Tailwind theme and a picture of it. |
| `get_prompt` | A ready prompt for one look with your subject filled in. |
| `match_palette` | Which looks fit a set of hex colours. |
| `compare_aesthetics` | Two looks side by side, with the editors' notes for pairs people confuse. |
| `list_aesthetics` | Every look in short form, by family or the decade it started. |
| `list_families` | The 12 families and how many looks each holds. |

Resources: `aesthetic://{id}/DESIGN.md`, `aesthetic://{id}/entry.md` and `kit://{id}.css`. In Claude Code, `@internet-aesthetics:aesthetic://frutiger-aero/DESIGN.md` attaches one to the chat. The server speaks protocol 2026-07-28 (stateless, `server/discover`) and every version back to 2024-11-05, and serves the Agent Skill over the Skills extension (`skills/list`, `skill://internet-aesthetics/SKILL.md`), so hosts that support it load the skill straight from the server.

## API and files

Plain HTTPS, no key, cached at the edge. Replace `{id}` with an entry's id, like `frutiger-aero`.

| Path | What it is |
| --- | --- |
| [`/llms.txt`](https://internetaesthetics.com/llms.txt) | The collection as an index for language models |
| [`/llms-full.txt`](https://internetaesthetics.com/llms-full.txt) | Every entry in one Markdown file |
| `/aesthetics/{id}.md` | One entry as Markdown |
| `/aesthetics/{id}/DESIGN.md` | One entry as a DESIGN.md: tokens in YAML plus do's and don'ts |
| [`/api/v1/aesthetics.json`](https://internetaesthetics.com/api/v1/aesthetics.json) | Every entry, short form |
| `/api/v1/aesthetics/{id}.json` | One entry in full, with references and prompt templates |
| [`/api/v1/references.json`](https://internetaesthetics.com/api/v1/references.json) | Every visual reference, with screenshot and thumbnail URLs |
| [`/api/v1/families.json`](https://internetaesthetics.com/api/v1/families.json) | The families and the entries in each |
| [`/api/v1/kits.json`](https://internetaesthetics.com/api/v1/kits.json) | Every UI kit with its stylesheet, pictures, fonts and tokens |
| [`/api/v1/pairs.json`](https://internetaesthetics.com/api/v1/pairs.json) | Pairs people confuse, with notes on telling them apart |
| [`/skills/internet-aesthetics/SKILL.md`](https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md) | The Agent Skill |

## Develop

```sh
pnpm install
pnpm dev                          # http://localhost:4321
pnpm build && pnpm check && pnpm test
pnpm deploy                       # build and deploy the Worker
pnpm readme                       # rewrite the agent section of this README
```

- `src/data/`: the collection as JSON (entries, families, pairs, references, covers).
- `src/assets/refs/`: public domain and CC0 images, credited in `src/data/refs.json`.
- `src/lib/`: data helpers, prompts, structured data, analytics settings, and `agents.ts`, the agent setup shown on the site and in this README.
- `src/pages/`: the site, plus the agent files: `llms.txt`, `llms-full.txt`, `aesthetics/[slug].md`, `api/v1/`, `search.json`, `skills/`, `.well-known/agent-skills/`.
- `skills/internet-aesthetics/SKILL.md`: the Agent Skill.
- `worker/`: the Cloudflare Worker. It serves `dist/`, runs the MCP server at `/mcp`, and reports agent and API traffic to PostHog.

`pnpm check` holds the site to its rules: one h1 per page, unique titles and descriptions, canonical links, valid structured data, sized images with alt text, working internal links, outside links only to credited sources, and no em or en dashes. Cloudflare Workers Builds deploys every push to `main`.

## Support

The guide, the API and the MCP server are free, with no key and no ads. Support pays for hosting and the research behind each entry.

<p>
  <a href="https://github.com/sponsors/ankushKun"><img alt="GitHub Sponsors" src="https://img.shields.io/badge/github_sponsors-ankushKun-ea4aaa?style=flat-square&logo=githubsponsors&logoColor=white"></a>
  <a href="https://ko-fi.com/ankushKun"><img alt="Ko-fi" src="https://img.shields.io/badge/ko--fi-ankushKun-ff6433?style=flat-square&logo=kofi&logoColor=white"></a>
  <a href="https://buymeacoffee.com/ankushKun"><img alt="Buy Me a Coffee" src="https://img.shields.io/badge/buy_me_a_coffee-ankushKun-ffdd00?style=flat-square&logo=buymeacoffee&logoColor=black"></a>
</p>

## Image rights

Every image on the site is public domain or CC0, credited to its maker with a link to its page on Wikimedia Commons. Design references are screenshots we took of other people's work, credited and linked. Entries are written in our own words and cite their research by name. Made something we show and want it credited differently or taken down? Email aesthetics@ankush.one.

<sub>Banner images: [Marble bust of Herodotos](https://commons.wikimedia.org/wiki/File:Marble_bust_of_Herodotos_MET_DT11742_(cropped).jpg), Roman, 2nd century, The Met, CC0. [Shinjuku neon signs](https://commons.wikimedia.org/wiki/File:Shinjuku_-_Shinjuku255.jpg), lumoplank, CC0. [The Carlyle, Miami Beach](https://commons.wikimedia.org/wiki/File:The_Carlyle_(neon_sign),_Miami_Beach,_east_view_up,_2018-08-21.jpg), Radomianin, 2018, public domain. [The Bookworm](https://commons.wikimedia.org/wiki/File:Carl_Spitzweg_-_%22The_Bookworm%22.jpg), Carl Spitzweg, c. 1850, public domain.</sub>
