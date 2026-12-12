// Writes the agent setup section of README.md (the prompt and the two commands) from src/lib/agents.ts.
// Run: pnpm readme
import { readFile, writeFile } from "node:fs/promises";
import { MCP_CMD, PROMPT, SKILL_CMD } from "../src/lib/agents.ts";

const README = new URL("../README.md", import.meta.url);
const START = "<!-- agents:start (written by scripts/readme.ts) -->";
const END = "<!-- agents:end -->";
const fence = (lang: string, body: string) => `\`\`\`${lang}\n${body}\n\`\`\``;

const section = [
  START,
  fence("text", PROMPT),
  "Or run the two commands yourself:",
  fence("sh", `${SKILL_CMD}\n${MCP_CMD}`),
  "Steps for each agent are at [internetaesthetics.com/agents](https://internetaesthetics.com/agents/).",
  END,
].join("\n\n");

const text = await readFile(README, "utf8");
const a = text.indexOf(START), b = text.indexOf(END);
if (a < 0 || b < 0) throw new Error("README.md has no agents markers");
await writeFile(README, text.slice(0, a) + section + text.slice(b + END.length));
console.log("README.md: agent section written");
