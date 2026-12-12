// How each agent connects the MCP server and installs the skill. One list for the /agents/ page and the README
// (scripts/readme.ts writes the README's client section from it). Checked against each client's own docs, December 2026.
export const MCP_URL = "https://internetaesthetics.com/mcp";
export const MCP_NAME = "internet-aesthetics";
export const SKILL_REPO = "ankushKun/internetaesthetics.com";
export const SKILL_NAME = "internet-aesthetics";
export const SKILL_URL = "https://internetaesthetics.com/skills/internet-aesthetics/SKILL.md";
export const SKILL_GITHUB = `https://github.com/${SKILL_REPO}/tree/main/skills/${SKILL_NAME}`;

/** The two commands that set up most agents at once. */
export const SKILL_CMD = `npx skills add ${SKILL_REPO} --skill ${SKILL_NAME} -g -y`;
export const MCP_CMD = `npx add-mcp ${MCP_URL} -n ${MCP_NAME} -g -y`;

/** Paste into any agent. Self-contained, so the agent never has to fetch instructions it cannot check. */
export const PROMPT = `Set up Internet Aesthetics (https://internetaesthetics.com) for the agent you are. It gives you the palette, type, rules and real references for 168 visual styles, so you can build in them.

1. Install its skill: ${SKILL_CMD}
   No Node? Save ${SKILL_URL} as ${SKILL_NAME}/SKILL.md in your skills folder.
2. Connect its MCP server: ${MCP_CMD}
   It is read only and needs no key or sign-in. If add-mcp stops or does not know your client, add a remote HTTP MCP server named ${MCP_NAME} with the URL ${MCP_URL} the way your client normally does (https://internetaesthetics.com/agents/#clients lists each one).

Done when search_aesthetics with "frutiger aero" returns results. Tell me what you changed and whether I need to restart.`;

const b64 = (s: string) => btoa(s);
const enc = encodeURIComponent;
const cursorConfig = enc(b64(JSON.stringify({ url: MCP_URL })));
const vscodeConfig = enc(JSON.stringify({ type: "http", url: MCP_URL }));

/** One-click installs. href works everywhere (GitHub strips app-scheme links); image is the vendor's own badge where one exists. */
export const ONE_CLICK = [
  { id: "cursor", name: "cursor", href: `https://cursor.com/install-mcp?name=${MCP_NAME}&config=${cursorConfig}`, badge: "https://cursor.com/deeplink/mcp-install-dark.svg" },
  { id: "vscode", name: "vs code", href: `https://vscode.dev/redirect/mcp/install?name=${MCP_NAME}&config=${vscodeConfig}`, badge: "https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white" },
  { id: "vscode_insiders", name: "vs code insiders", href: `https://insiders.vscode.dev/redirect/mcp/install?name=${MCP_NAME}&config=${vscodeConfig}&quality=insiders`, badge: "https://img.shields.io/badge/VS_Code_Insiders-Install_Server-24bfa5?style=flat-square&logo=visualstudiocode&logoColor=white" },
  { id: "kiro", name: "kiro", href: `https://kiro.dev/launch/mcp/add?name=${MCP_NAME}&config=${enc(JSON.stringify({ url: MCP_URL, disabled: false, autoApprove: [] }))}`, badge: "https://kiro.dev/images/add-to-kiro.svg" },
  { id: "lm_studio", name: "lm studio", href: `https://lmstudio.ai/install-mcp?name=${MCP_NAME}&config=${cursorConfig}`, badge: "https://files.lmstudio.ai/deeplink/mcp-install-light.svg" },
  { id: "goose", name: "goose", href: `https://block.github.io/goose/extension?url=${enc(MCP_URL)}&type=streamable_http&id=${MCP_NAME}&name=${enc("Internet Aesthetics")}&description=${enc("Field guide to 168 internet aesthetics")}`, badge: "https://block.github.io/goose/img/extension-install-dark.svg" },
] as const;

export type Group = "terminal" | "editor" | "app";
export type Client = {
  id: string;
  name: string;
  group: Group;
  /** what it was called until recently */
  was?: string;
  /** a shell command that adds the server */
  cmd?: string;
  /** a config file and what to put in it, when there is no command */
  file?: string;
  config?: string;
  /** clicks in an app */
  steps?: string;
  /** installs the skill */
  skill?: string;
  /** or: where to save SKILL.md when no command exists */
  skillDir?: string;
};

const json = (o: unknown) => JSON.stringify(o, null, 2);
const npxSkill = (agent: string) => `npx skills add ${SKILL_REPO} --skill ${SKILL_NAME} -a ${agent} -g -y`;

export const CLIENTS: Client[] = [
  // terminal agents
  { id: "claude-code", name: "Claude Code", group: "terminal", cmd: `claude mcp add --transport http --scope user ${MCP_NAME} ${MCP_URL}`, skill: npxSkill("claude-code") },
  { id: "codex", name: "Codex", group: "terminal", cmd: `codex mcp add ${MCP_NAME} --url ${MCP_URL}`, skill: npxSkill("codex") },
  { id: "opencode", name: "OpenCode", group: "terminal", cmd: `opencode mcp add ${MCP_NAME} --url ${MCP_URL} --global`, skill: npxSkill("opencode") },
  { id: "gemini-cli", name: "Gemini CLI", group: "terminal", cmd: `gemini mcp add --transport http -s user ${MCP_NAME} ${MCP_URL}`, skill: npxSkill("gemini-cli") },
  { id: "antigravity", name: "Antigravity CLI", group: "terminal", cmd: `agy mcp add ${MCP_NAME} ${MCP_URL}`, skillDir: "~/.agents/skills/" },
  { id: "grok", name: "Grok Build", group: "terminal", cmd: `grok mcp add --transport http ${MCP_NAME} ${MCP_URL}`, skill: npxSkill("grok") },
  { id: "copilot-cli", name: "GitHub Copilot CLI", group: "terminal", cmd: `copilot mcp add --transport http ${MCP_NAME} ${MCP_URL}`, skill: npxSkill("github-copilot") },
  { id: "hermes", name: "Hermes Agent", group: "terminal", cmd: `hermes mcp add ${MCP_NAME} --url ${MCP_URL}`, skill: `hermes skills install ${SKILL_REPO}/skills/${SKILL_NAME}` },
  { id: "amp", name: "Amp", group: "terminal", cmd: `amp mcp add ${MCP_NAME} ${MCP_URL}`, skill: npxSkill("amp") },
  { id: "droid", name: "Factory Droid", group: "terminal", cmd: `droid mcp add ${MCP_NAME} ${MCP_URL} --type http`, skill: npxSkill("droid") },
  { id: "devin", name: "Devin CLI", group: "terminal", cmd: `devin mcp add -s user ${MCP_NAME} ${MCP_URL}`, skillDir: "~/.agents/skills/" },
  { id: "qwen", name: "Qwen Code", group: "terminal", cmd: `qwen mcp add --transport http --scope user ${MCP_NAME} ${MCP_URL}`, skillDir: "~/.qwen/skills/" },
  { id: "kiro-cli", name: "Kiro CLI", group: "terminal", cmd: `kiro-cli mcp add --name ${MCP_NAME} --url ${MCP_URL} --scope global`, skillDir: "~/.kiro/skills/" },
  { id: "auggie", name: "Augment (Auggie)", group: "terminal", cmd: `auggie mcp add ${MCP_NAME} --transport http --url ${MCP_URL}`, skillDir: "~/.augment/skills/" },
  { id: "cline-cli", name: "Cline CLI", group: "terminal", cmd: `cline mcp add ${MCP_NAME} ${MCP_URL} --transport http --yes`, skillDir: "~/.cline/skills/" },
  { id: "goose", name: "Goose", group: "terminal", cmd: `goose session --with-streamable-http-extension "${MCP_URL}"`, steps: "To keep it, run goose configure, then Add Extension, Remote Extension (Streamable HTTP).", skill: npxSkill("goose") },
  { id: "crush", name: "Crush", group: "terminal", file: "crush.json", config: json({ mcp: { [MCP_NAME]: { type: "http", url: MCP_URL } } }), skillDir: "~/.config/crush/skills/" },

  // editors
  { id: "cursor", name: "Cursor", group: "editor", was: "now Grok Build", file: "~/.cursor/mcp.json", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }), skill: npxSkill("cursor") },
  { id: "vscode", name: "VS Code with Copilot", group: "editor", cmd: `code --add-mcp '${JSON.stringify({ name: MCP_NAME, type: "http", url: MCP_URL })}'`, skill: npxSkill("github-copilot") },
  { id: "windsurf", name: "Windsurf", group: "editor", was: "now Devin Desktop", file: "~/.config/devin/mcp_config.json", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL, transport: "http" } } }), skillDir: "~/.agents/skills/" },
  { id: "zed", name: "Zed", group: "editor", file: "settings.json (zed: open settings file)", config: json({ context_servers: { [MCP_NAME]: { url: MCP_URL } } }), skill: npxSkill("zed") },
  { id: "cline", name: "Cline", group: "editor", file: "cline_mcp_settings.json (MCP Servers, Configure)", config: json({ mcpServers: { [MCP_NAME]: { type: "streamableHttp", url: MCP_URL } } }), skillDir: "~/.cline/skills/" },
  { id: "roo", name: "Roo Code", group: "editor", file: ".roo/mcp.json", config: json({ mcpServers: { [MCP_NAME]: { type: "streamable-http", url: MCP_URL } } }), skill: npxSkill("roo") },
  { id: "kilo", name: "Kilo Code", group: "editor", file: "~/.config/kilo/kilo.json", config: json({ mcp: { [MCP_NAME]: { type: "remote", url: MCP_URL, enabled: true } } }), skillDir: "~/.kilo/skills/" },
  { id: "kiro", name: "Kiro", group: "editor", file: "~/.kiro/settings/mcp.json", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }), skillDir: "~/.kiro/skills/" },
  { id: "trae", name: "Trae", group: "editor", file: ".trae/mcp.json (turn on Enable Project MCP)", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }), skill: npxSkill("trae") },
  { id: "warp", name: "Warp", group: "editor", steps: "Settings, MCP Servers, + Add, then paste:", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }), skill: npxSkill("warp") },
  { id: "lm-studio", name: "LM Studio", group: "editor", file: "mcp.json (Program, Install, Edit mcp.json)", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }) },

  // chat apps
  { id: "construct", name: "Construct", group: "app", steps: `Apps, then paste ${MCP_URL} and Add. For the skill, add it from the GitHub folder ${SKILL_GITHUB}.` },
  { id: "claude", name: "Claude (claude.ai and Claude Desktop)", group: "app", steps: `Customize, Connectors, Add, Add custom connector. Paste ${MCP_URL} and choose no sign-in.` },
  { id: "chatgpt", name: "ChatGPT", group: "app", steps: `Plugins, +, Add custom MCP server. Paste ${MCP_URL}, choose no authentication, then create and install it. Business, Enterprise and Edu plans.` },
  { id: "xai", name: "Grok API (xAI)", group: "app", steps: "Pass the server as a tool to the Responses API:", config: json({ type: "mcp", server_url: MCP_URL, server_label: MCP_NAME }) },
];

export const GROUPS: [Group, string][] = [
  ["terminal", "terminal agents"],
  ["editor", "editors"],
  ["app", "chat apps and apis"],
];
