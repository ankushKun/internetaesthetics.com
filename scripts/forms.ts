// Writes the GitHub issue forms in .github/ISSUE_TEMPLATE from src/lib/submit.ts. Run: pnpm forms
// scripts/submit.test.ts fails when the committed forms differ from what this writes.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FORMS, type Field } from "../src/lib/submit.ts";
import { CLIENTS } from "../src/lib/agents.ts";

// Forms that only live on GitHub: problems and ideas, not additions to the collection.
const OTHER: { file: string; name: string; about: string; title: string; label: string; intro: string; fields: Field[] }[] = [
  {
    file: "bug.yml",
    name: "Site problem",
    about: "A page that breaks, looks wrong or says something wrong",
    title: "Site: ",
    label: "bug",
    intro: "For a wrong fact, credit or colour in a style, the correction form is quicker.",
    fields: [
      { id: "page", label: "Page", type: "url", required: true },
      { id: "what", label: "What happened", type: "textarea", required: true },
      { id: "expected", label: "What you expected", type: "textarea" },
      { id: "device", label: "Device and browser", type: "text", hint: "like iPhone 16, Safari" },
    ],
  },
  {
    file: "agents.yml",
    name: "Agent, MCP or API problem",
    about: "The MCP server, the Agent Skill or the JSON and Markdown files misbehave",
    title: "Agents: ",
    label: "agents",
    intro: "Setup for each agent is at https://internetaesthetics.com/agents/ and the MCP tools are listed at https://internetaesthetics.com/mcp",
    fields: [
      { id: "agent", label: "Agent", type: "select", required: true, options: [...CLIENTS.map((c) => c.name), "Other"] },
      { id: "call", label: "What you called", type: "text", required: true, hint: "a tool like get_moodboard, or a file like /api/v1/aesthetics.json" },
      { id: "what", label: "What happened", type: "textarea", required: true, hint: "paste the reply or the error", render: "text" },
      { id: "expected", label: "What you expected", type: "textarea" },
    ],
  },
  {
    file: "idea.yml",
    name: "Idea",
    about: "Something the site, the agent tools or the collection could do",
    title: "Idea: ",
    label: "idea",
    intro: "One idea per issue, please.",
    fields: [
      { id: "idea", label: "The idea", type: "textarea", required: true },
      { id: "why", label: "Why it helps", type: "textarea", hint: "who it is for and what it makes easier" },
    ],
  },
];

const q = (s: string) => JSON.stringify(s);
const field = (x: Field) => {
  if (x.type === "checks")
    return [`  - type: checkboxes`, `    id: ${x.id}`, `    attributes:`, `      label: ${q(x.label)}`, `      options:`, ...x.options!.flatMap((o) => [`        - label: ${q(o)}`, `          required: true`])].join("\n");
  const kind = x.type === "textarea" ? "textarea" : x.type === "select" ? "dropdown" : "input";
  const lines = [`  - type: ${kind}`, `    id: ${x.id}`, `    attributes:`, `      label: ${q(x.label)}`];
  if (x.hint) lines.push(`      description: ${q(x.hint)}`);
  if (x.type === "url") lines.push(`      placeholder: "https://"`);
  if (x.options) lines.push(`      options:`, ...x.options.map((o) => `        - ${q(o)}`));
  if (x.render) lines.push(`      render: ${x.render}`);
  lines.push(`    validations:`, `      required: ${!!x.required}`);
  return lines.join("\n");
};

export const files = (): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const f of FORMS)
    out[`${f.type}.yml`] = [
      "# Written by scripts/forms.ts from src/lib/submit.ts. Edit there, then run pnpm forms.",
      `name: ${q(f.name)}`,
      `description: ${q(f.about)}`,
      `title: ${q(f.title({}))}`,
      `labels: [${["submission", f.label].map(q).join(", ")}]`,
      "body:",
      "  - type: markdown",
      "    attributes:",
      `      value: ${q("Anything public in a style is welcome with a link and a credit. A bot checks it here, and once accepted it opens a pull request that adds it to the site.")}`,
      ...f.fields.map(field),
      "",
    ].join("\n");
  for (const f of OTHER)
    out[f.file] = [
      "# Written by scripts/forms.ts. Edit there, then run pnpm forms.",
      `name: ${q(f.name)}`,
      `description: ${q(f.about)}`,
      `title: ${q(f.title)}`,
      `labels: [${q(f.label)}]`,
      "body:",
      "  - type: markdown",
      "    attributes:",
      `      value: ${q(f.intro)}`,
      ...f.fields.map(field),
      "",
    ].join("\n");
  out["config.yml"] = [
    "# Written by scripts/forms.ts. Every issue starts from a form.",
    "blank_issues_enabled: false",
    "contact_links:",
    `  - name: ${q("Submit without a GitHub account")}`,
    `    url: ${q("https://internetaesthetics.com/submit/")}`,
    `    about: ${q("The same forms on the site")}`,
    `  - name: ${q("Change a credit or take something down")}`,
    `    url: ${q("https://internetaesthetics.com/about/#rights")}`,
    `    about: ${q("Email us; we act within two working days")}`,
    `  - name: ${q("Report a security problem")}`,
    `    url: ${q("https://github.com/ankushKun/internetaesthetics.com/security/policy")}`,
    `    about: ${q("Privately, by email, not in a public issue")}`,
    "",
  ].join("\n");
  return out;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = new URL("../.github/ISSUE_TEMPLATE/", import.meta.url);
  for (const [name, text] of Object.entries(files())) writeFileSync(new URL(name, dir), text);
  console.log(`.github/ISSUE_TEMPLATE: ${Object.keys(files()).length} files written`);
}
