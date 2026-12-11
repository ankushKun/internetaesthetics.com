// The Agent Skill, served from the site so agents can install it without GitHub. Source: skills/internet-aesthetics/SKILL.md.
import type { APIRoute } from "astro";
import skill from "../../../../skills/internet-aesthetics/SKILL.md?raw";

export const GET: APIRoute = () => new Response(skill, { headers: { "content-type": "text/markdown; charset=utf-8" } });
