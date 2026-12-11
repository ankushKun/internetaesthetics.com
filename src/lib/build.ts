// The commit a build came from, stamped on every analytics event so changes can be compared release to release.
import { execSync } from "node:child_process";

const fromGit = () => {
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
};
export const BUILD = (process.env.WORKERS_CI_COMMIT_SHA ?? "").slice(0, 7) || fromGit() || "unknown";
