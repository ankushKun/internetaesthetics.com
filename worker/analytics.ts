// Server-side analytics: who asked for what, sent to PostHog after the response so nobody waits on it.
// Browsers report their own pageviews and clicks; the Worker reports agent files, the API, MCP, and every request
// from a client that is not a browser (AI crawlers, search bots, link previews, command line tools).
import { POSTHOG_HOST, POSTHOG_KEY, SITE_HOST } from "../src/lib/analytics.ts";

export type Props = Record<string, unknown>;
export type Track = (event: string, props?: Props) => void;
export type Kind = "mcp" | "api" | "markdown" | "llms_txt" | "search_index" | "sitemap" | "robots" | "page" | "asset";
export type Agent = { name: string; kind: "ai" | "search" | "preview" | "monitor" | "tool" | "bot" | "browser" };

// first match wins, so the specific names sit above the general ones
const AGENTS: [RegExp, string, Agent["kind"]][] = [
  ...["GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-User", "Claude-SearchBot", "anthropic-ai", "PerplexityBot", "Perplexity-User", "Google-Extended", "GoogleOther", "Applebot-Extended", "Bytespider", "CCBot", "Amazonbot", "meta-externalagent", "meta-externalfetcher", "cohere-ai", "DuckAssistBot", "MistralAI-User", "YouBot", "Diffbot", "Timpibot", "ImagesiftBot", "PetalBot"].map(
    (n): [RegExp, string, Agent["kind"]] => [new RegExp(n.replace(/-/g, "\\-"), "i"), n, "ai"],
  ),
  ...["Googlebot", "bingbot", "DuckDuckBot", "YandexBot", "Baiduspider", "Applebot", "Slurp", "SeznamBot", "Qwantbot", "Kagibot"].map((n): [RegExp, string, Agent["kind"]] => [new RegExp(n, "i"), n, "search"]),
  ...["facebookexternalhit", "Twitterbot", "Slackbot", "Discordbot", "LinkedInBot", "WhatsApp", "TelegramBot", "redditbot", "Pinterestbot", "Embedly", "iframely", "Mastodon", "Bluesky"].map(
    (n): [RegExp, string, Agent["kind"]] => [new RegExp(n, "i"), n, "preview"],
  ),
  ...["UptimeRobot", "Pingdom", "Better Uptime", "StatusCake", "Lighthouse", "Chrome-Lighthouse", "PageSpeed", "GTmetrix"].map((n): [RegExp, string, Agent["kind"]] => [new RegExp(n, "i"), n, "monitor"]),
  [/HeadlessChrome/i, "HeadlessChrome", "tool"],
];

/** Who asked: a named crawler or tool, or a browser. */
export const agentOf = (ua: string): Agent => {
  if (!ua) return { name: "none", kind: "tool" };
  for (const [re, name, kind] of AGENTS) if (re.test(ua)) return { name, kind };
  if (/bot\b|crawl|spider|scrape/i.test(ua)) return { name: ua.match(/[\w.-]*(bot|crawler|spider)[\w.-]*/i)?.[0] ?? "bot", kind: "bot" };
  if (/^Mozilla\/5\.0 \(/.test(ua) && /(Chrome|Safari|Firefox|Gecko)\//.test(ua)) return { name: "browser", kind: "browser" };
  return { name: ua.split(/[/\s;(]/)[0] || "unknown", kind: "tool" };
};

export const kindOf = (path: string, contentType: string | null): Kind => {
  if (path === "/mcp" || path === "/mcp/") return "mcp";
  if (path === "/api/stars") return "asset"; // fetched by every page view; not worth an event each time
  if (path.startsWith("/api/")) return "api";
  if (path.endsWith(".md")) return "markdown";
  if (path === "/llms.txt" || path === "/llms-full.txt") return "llms_txt";
  if (path === "/search.json") return "search_index";
  if (path === "/sitemap.xml") return "sitemap";
  if (path === "/robots.txt") return "robots";
  if ((contentType ?? "").includes("text/markdown")) return "markdown"; // a page answered in Markdown to an agent
  return (contentType ?? "").includes("text/html") ? "page" : "asset";
};

/** Agent files, the API and MCP are always worth an event; pages and assets only when no browser asked. */
export const reported = (kind: Kind, agent: Agent["kind"]) => (kind !== "page" && kind !== "asset") || agent !== "browser";

/** The distinct id posthog-js keeps in its cookie, so a browser's server requests join its person. */
export const browserId = (cookie: string): string | null => {
  const raw = cookie.match(new RegExp(`(?:^|;\\s*)ph_${POSTHOG_KEY}_posthog=([^;]+)`))?.[1];
  if (!raw) return null;
  try {
    const id = JSON.parse(decodeURIComponent(raw)).distinct_id;
    return typeof id === "string" && id ? id : null;
  } catch {
    return null;
  }
};

const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
const domainOf = (u: string | null) => {
  try {
    return u ? new URL(u).hostname : "$direct";
  } catch {
    return "$direct";
  }
};

/** The aesthetic a path is about, and in what form. */
export const subjectOf = (path: string): Props => {
  const m = path.match(/^\/(?:api\/v1\/)?aesthetics\/([a-z0-9-]+)(\/|\.md|\.json)$/);
  return m && m[1] !== "timeline" ? { aesthetic_id: m[1], format: m[2] === "/" ? "html" : m[2].slice(1) } : {};
};

/** Everything a request says about who sent it: client, referrer and what Cloudflare knows about where it came from. */
export const context = async (req: Request) => {
  const url = new URL(req.url);
  const h = req.headers;
  const cf = ((req as Request & { cf?: Record<string, unknown> }).cf ?? {}) as Record<string, any>;
  const ua = h.get("user-agent") ?? "";
  const ip = h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? "";
  const agent = agentOf(ua);
  const person = browserId(h.get("cookie") ?? "");
  const referrer = h.get("referer");
  return {
    agent,
    distinctId: person ?? `srv_${await hash(`${ip}|${ua}`)}`,
    props: {
      site: SITE_HOST,
      $lib: "cloudflare-worker",
      $process_person_profile: !!person,
      $current_url: url.href,
      $host: url.host,
      $pathname: url.pathname,
      url_query: url.search || null,
      $ip: ip || null,
      $raw_user_agent: ua,
      $referrer: referrer ?? "$direct",
      $referring_domain: domainOf(referrer),
      agent_name: agent.name,
      agent_kind: agent.kind,
      is_bot: agent.kind !== "browser",
      accept: h.get("accept"),
      accept_language: h.get("accept-language"),
      accept_encoding: h.get("accept-encoding"),
      sec_purpose: h.get("sec-purpose") ?? h.get("purpose"),
      sec_ch_ua: h.get("sec-ch-ua"),
      sec_ch_ua_platform: h.get("sec-ch-ua-platform"),
      sec_ch_ua_mobile: h.get("sec-ch-ua-mobile"),
      cf_ray: h.get("cf-ray"),
      cf_country: cf.country,
      cf_city: cf.city,
      cf_region: cf.region,
      cf_region_code: cf.regionCode,
      cf_postal_code: cf.postalCode,
      cf_continent: cf.continent,
      cf_is_eu: cf.isEUCountry === "1",
      cf_timezone: cf.timezone,
      cf_latitude: cf.latitude,
      cf_longitude: cf.longitude,
      cf_asn: cf.asn,
      cf_as_organization: cf.asOrganization,
      cf_colo: cf.colo,
      cf_http_protocol: cf.httpProtocol,
      cf_tls_version: cf.tlsVersion,
      cf_client_tcp_rtt: cf.clientTcpRtt,
      ...subjectOf(url.pathname),
    } as Props,
  };
};

/** Collects a request's events and sends them in one batch. Sending never throws and never delays the response. */
export const sender = (distinctId: string, base: Props) => {
  const batch: Props[] = [];
  return {
    track: ((event, props = {}) => batch.push({ event, distinct_id: distinctId, timestamp: new Date().toISOString(), properties: { ...base, ...props } })) as Track,
    flush: () =>
      batch.length
        ? fetch(`${POSTHOG_HOST}/batch/`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ api_key: POSTHOG_KEY, batch }) }).then(
            () => undefined,
            () => undefined,
          )
        : Promise.resolve(),
    get size() {
      return batch.length;
    },
  };
};
