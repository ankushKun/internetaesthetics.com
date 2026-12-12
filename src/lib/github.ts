// The repository's star count, read once per build. Undefined when GitHub can't be reached, so the build never fails on it.
import { REPO } from "./data";

const token = process.env.GITHUB_TOKEN;
export const stars: number | undefined = await fetch(REPO.replace("https://github.com/", "https://api.github.com/repos/"), {
  headers: { accept: "application/vnd.github+json", "user-agent": "internetaesthetics-build", ...(token ? { authorization: `Bearer ${token}` } : {}) },
  signal: AbortSignal.timeout(5000),
})
  .then((r) => (r.ok ? r.json() : undefined))
  .then((j) => (typeof j?.stargazers_count === "number" ? j.stargazers_count : undefined))
  .catch(() => undefined);

/** 1, 999, 1.2k, 12k: the way star counts are usually written. */
export const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n).toLowerCase();
