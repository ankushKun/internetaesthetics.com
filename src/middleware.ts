// Links that leave the site open in a new tab, so the guide stays open behind them. Runs on every page the dev
// server serves and every page the build writes, so both behave the same; scripts/check.mjs fails if one is missed.
import { defineMiddleware } from "astro:middleware";

const SITE = "https://internetaesthetics.com";

export const newTab = (html: string) =>
  html.replace(/<a\b[^>]*>/g, (tag) => {
    const href = tag.match(/\shref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/);
    const url = href && (href[1] ?? href[2] ?? href[3]);
    if (!url || !/^https?:\/\//i.test(url) || url.startsWith(SITE) || /\starget=/i.test(tag)) return tag;
    const rel = tag.match(/\srel=(?:"([^"]*)"|'([^']*)')/);
    if (!rel) return tag.replace(/\s*\/?>$/, ' target="_blank" rel="noopener">');
    const values = (rel[1] ?? rel[2]).split(/\s+/).filter(Boolean);
    if (!values.includes("noopener")) values.push("noopener");
    return tag.replace(rel[0], ` rel="${values.join(" ")}" target="_blank"`);
  });

export const onRequest = defineMiddleware(async (_, next) => {
  const res = await next();
  if (!res.headers.get("content-type")?.includes("text/html")) return res;
  return new Response(newTab(await res.text()), { status: res.status, headers: res.headers });
});
