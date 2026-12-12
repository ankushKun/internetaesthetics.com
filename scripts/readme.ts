// Writes the agent setup section of README.md from src/lib/agents.ts, the same list the /agents/ page shows.
// Run: pnpm readme
import { readFile, writeFile } from "node:fs/promises";
import { CLIENTS, GROUPS, MCP_CMD, ONE_CLICK, PROMPT, SKILL_CMD, SKILL_URL, type Client } from "../src/lib/agents.ts";

const README = new URL("../README.md", import.meta.url);
const START = "<!-- agents:start (written by scripts/readme.ts) -->";
const END = "<!-- agents:end -->";
const fence = (lang: string, body: string) => `\`\`\`${lang}\n${body}\n\`\`\``;

const client = (c: Client) => {
  const parts: string[] = [];
  if (c.site) parts.push(`[${new URL(c.site).host}](${c.site})`);
  if (c.steps) parts.push(c.steps);
  const sh = [c.cmd, c.skill].filter(Boolean).join("\n");
  if (sh) parts.push(fence("sh", sh));
  if (c.config) parts.push(`${c.file ? `\`${c.file}\`` : ""}\n\n${fence(c.config.trim().startsWith("{") ? "json" : "toml", c.config)}`.trim());
  if (c.skillDir) parts.push(`Skill: save [SKILL.md](${SKILL_URL}) as \`${c.skillDir}internet-aesthetics/SKILL.md\`.`);
  return `<details><summary><b>${c.name}</b>${c.was ? ` <sub>(${c.was})</sub>` : ""}</summary>\n\n${parts.join("\n\n")}\n\n</details>`;
};

const section = [
  START,
  fence("text", PROMPT),
  "Or run the two commands yourself:",
  fence("sh", `${SKILL_CMD}\n${MCP_CMD}`),
  "Or install the server in one click:",
  `<p>\n${ONE_CLICK.map((o) => `  <a href="${o.href}"><img src="${o.badge}" alt="Add to ${o.name}" height="32"></a>`).join("\n")}\n</p>`,
  ...GROUPS.map(([g, label]) => `#### ${label}\n\n${CLIENTS.filter((c) => c.group === g).map(client).join("\n\n")}`),
  END,
].join("\n\n");

const text = await readFile(README, "utf8");
const a = text.indexOf(START), b = text.indexOf(END);
if (a < 0 || b < 0) throw new Error("README.md has no agents markers");
await writeFile(README, text.slice(0, a) + section + text.slice(b + END.length));
console.log(`README.md: agent section written, ${CLIENTS.length} clients, ${ONE_CLICK.length} one-click installs`);
