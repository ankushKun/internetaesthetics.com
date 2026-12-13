// Proves to the official MCP Registry that we own internetaesthetics.com, so the server can be published as
// com.internetaesthetics/internet-aesthetics (server.json). The private half of this Ed25519 key stays off the repo.
import type { APIRoute } from "astro";

export const GET: APIRoute = () => new Response("v=MCPv1; k=ed25519; p=b7YjeFqZ0dL7EC3CtAYBN1hqshydgScyW4bV3R/PLv4=\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
