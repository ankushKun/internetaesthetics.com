// How each agent connects the MCP server and installs the skill. One list for the /agents/ page and the README
// (scripts/readme.ts writes the README's client section from it). Checked against each client's own docs, December 2026.
export const MCP_URL = "https://internetaesthetics.com/mcp";
export const MCP_NAME = "internet-aesthetics";
// a small repo of its own: the skills CLI clones a whole repo, and this one is mostly screenshots
export const SKILL_REPO = "ankushKun/internet-aesthetics";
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
   It needs no key or sign-in, and every tool only reads except send_feedback. If add-mcp stops or does not know your client, add a remote HTTP MCP server named ${MCP_NAME} with the URL ${MCP_URL} the way your client normally does (https://internetaesthetics.com/agents/#clients lists each one).

Done when search_aesthetics with "frutiger aero" returns results. Tell me what you changed and whether I need to restart.`;

const b64 = (s: string) => btoa(s);
const enc = encodeURIComponent;
const cursorConfig = enc(b64(JSON.stringify({ url: MCP_URL })));
const vscodeConfig = enc(JSON.stringify({ type: "http", url: MCP_URL }));

/** One-click installs. href works everywhere (GitHub strips app-scheme links); image is the vendor's own badge where one exists. */
export const ONE_CLICK = [
  { id: "cursor", name: "cursor", href: `https://cursor.com/install-mcp?name=${MCP_NAME}&config=${cursorConfig}`, badge: "https://cursor.com/deeplink/mcp-install-dark.svg" },
  { id: "vscode", name: "vs code", href: `https://vscode.dev/redirect/mcp/install?name=${MCP_NAME}&config=${vscodeConfig}`, badge: "https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white" },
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
  /** the app's own site, linked from its row */
  site?: string;
  /** installs the skill */
  skill?: string;
  /** or: where to save SKILL.md when no command exists */
  skillDir?: string;
};

const json = (o: unknown) => JSON.stringify(o, null, 2);
const npxSkill = (agent: string) => `npx skills add ${SKILL_REPO} --skill ${SKILL_NAME} -a ${agent} -g -y`;

export const CLIENTS: Client[] = [
  // apps, Construct Computer first
  { id: "construct", name: "Construct Computer", group: "app", site: "https://construct.computer", steps: `Open Apps, paste ${MCP_URL} and choose Add. For the skill, add it from the GitHub folder ${SKILL_GITHUB}.` },
  { id: "claude", name: "Claude (claude.ai and Claude Desktop)", group: "app", steps: `Customize, Connectors, Add, Add custom connector. Paste ${MCP_URL} and choose no sign-in.` },
  { id: "chatgpt", name: "ChatGPT", group: "app", steps: `Plugins, +, Add custom MCP server. Paste ${MCP_URL}, choose no authentication, then create and install it. Business, Enterprise and Edu plans.` },

  // terminal agents
  { id: "claude-code", name: "Claude Code", group: "terminal", cmd: `claude mcp add --transport http --scope user ${MCP_NAME} ${MCP_URL}`, skill: npxSkill("claude-code") },
  { id: "codex", name: "Codex", group: "terminal", cmd: `codex mcp add ${MCP_NAME} --url ${MCP_URL}`, skill: npxSkill("codex") },
  { id: "opencode", name: "OpenCode", group: "terminal", cmd: `opencode mcp add ${MCP_NAME} --url ${MCP_URL} --global`, skill: npxSkill("opencode") },
  { id: "antigravity", name: "Antigravity CLI", group: "terminal", cmd: `agy mcp add ${MCP_NAME} ${MCP_URL}`, skillDir: "~/.agents/skills/" },

  // editors
  { id: "cursor", name: "Cursor", group: "editor", was: "now Grok Build", file: "~/.cursor/mcp.json", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }), skill: npxSkill("cursor") },
  { id: "vscode", name: "VS Code with Copilot", group: "editor", cmd: `code --add-mcp '${JSON.stringify({ name: MCP_NAME, type: "http", url: MCP_URL })}'`, skill: npxSkill("github-copilot") },
  { id: "windsurf", name: "Windsurf", group: "editor", was: "now Devin Desktop", file: "~/.config/devin/mcp_config.json", config: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL, transport: "http" } } }), skillDir: "~/.agents/skills/" },
  { id: "zed", name: "Zed", group: "editor", file: "settings.json (zed: open settings file)", config: json({ context_servers: { [MCP_NAME]: { url: MCP_URL } } }), skill: npxSkill("zed") },
];

export const GROUPS: [Group, string][] = [
  ["app", "apps"],
  ["terminal", "terminal agents"],
  ["editor", "editors"],
];
