// Agent Skills discovery, so `npx skills add internetaesthetics.com` finds the skill on this domain.
import type { APIRoute } from "astro";
import { createHash } from "node:crypto";
import skill from "../../../../skills/internet-aesthetics/SKILL.md?raw";
import { SKILL_URL } from "../../../lib/agents";

const field = (k: string) => skill.match(new RegExp(`^${k}: (.*)$`, "m"))?.[1].trim() ?? "";

export const GET: APIRoute = () =>
  Response.json({
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [{ name: field("name"), description: field("description"), type: "skill-md", url: SKILL_URL, digest: `sha256:${createHash("sha256").update(skill).digest("hex")}` }],
  });
