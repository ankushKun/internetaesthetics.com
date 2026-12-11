// The Worker: the static site from dist/, and the MCP server at /mcp. Only /mcp runs code (run_worker_first in
// wrangler.jsonc); every other request is answered straight from the static assets.
import { handle, type Assets } from "./mcp.ts";

type Env = { ASSETS: Assets };

export default {
  fetch(req: Request, env: Env) {
    const { pathname } = new URL(req.url);
    return pathname === "/mcp" || pathname === "/mcp/" ? handle(req, env.ASSETS) : env.ASSETS.fetch(req);
  },
};
