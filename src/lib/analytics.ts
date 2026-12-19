import families from "../data/families.json" with { type: "json" };

// One PostHog project for the browser and the Worker, through the api.ankushkun.com proxy to PostHog's EU cloud.
// The project token is public by design: it can only send events, never read them.
export const POSTHOG_KEY = "phc_nBvIMuMmaqQkAXL36Bi6eyTRga0A04klevYFyZf4cfc";
export const POSTHOG_HOST = "https://api.ankushkun.com/spot";
export const POSTHOG_UI = "https://eu.posthog.com";
/** Only the live site reports; dev servers, previews and tests stay quiet. The project is shared, so every event says which site. */
export const SITE_HOST = "internetaesthetics.com";

const FAMILY_PATHS = new Set(families.map((f) => `/aesthetics/${f.id}/`));

/** What kind of page a path is, on every event. */
export const pageType = (path: string) => {
  if (path === "/") return "home";
  if (path === "/aesthetics/") return "browse";
  if (path.startsWith("/aesthetics/timeline/")) return "timeline";
  if (FAMILY_PATHS.has(path)) return "family";
  if (path.startsWith("/aesthetics/")) return "aesthetic";
  if (path === "/compare/") return "compare_index";
  if (path.startsWith("/compare/")) return "compare";
  if (path === "/404/") return "not_found";
  return path.split("/")[1] || "other";
};
