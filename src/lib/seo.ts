// Structured data. One @graph per page; ids are absolute URLs so entities link up across pages.
import { DISCORD, NAME, REPO, SITE, UPDATED, familyById, type Aesthetic, type Inspiration, type Ref } from "./data";

export const abs = (path: string) => new URL(path, SITE).href;
const site = { "@id": `${SITE}/#site` };
const publisher = { "@id": `${SITE}/#org` };
const termSet = { "@id": `${SITE}/aesthetics/#set` };

export const LICENCE = {
  "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
} as const;
/** The licence deed for public domain and CC0 images; other licences have none here and are named in text. */
export const licenceUrl = (r: Pick<Ref, "licence">): string | undefined => LICENCE[r.licence as keyof typeof LICENCE];

/** At most n characters, ending on a whole sentence when one ends past halfway, else on a whole word: search results
 * show about 160 characters of a description and cut the rest mid-word. */
export const fit = (s: string, n = 160) => {
  if (s.length <= n) return s;
  const end = Math.max(...[".", "!", "?"].map((c) => s.lastIndexOf(c + " ", n - 1)));
  if (end >= n / 2) return s.slice(0, end + 1);
  return s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;:]$/, "") + "…";
};

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

export const websiteNodes = () => [
  {
    "@type": "WebSite",
    "@id": site["@id"],
    url: `${SITE}/`,
    name: NAME,
    alternateName: "internetaesthetics.com",
    description: "Every style the internet has a name for, from Frutiger Aero to Bauhaus, with real references, palettes and type for people and AI agents.",
    inLanguage: "en",
    publisher,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE}/aesthetics/?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@type": "Organization",
    "@id": publisher["@id"],
    name: NAME,
    url: `${SITE}/`,
    logo: abs("/favicon.svg"),
    description: "Internet Aesthetics is a free reference of every named visual style from the internet and print, with palettes, type, real references and an MCP server, API and skill so AI agents can design in them.",
    email: "aesthetics@ankushkun.com",
    contactPoint: { "@type": "ContactPoint", email: "aesthetics@ankushkun.com", contactType: "editorial and takedown requests" },
    founder: { "@type": "Person", "@id": "https://ankushkun.com/#person", name: "Ankush", url: "https://ankushkun.com/" },
    sameAs: [REPO, DISCORD.href],
  },
];

/** The MCP server and API as software: what engines read to say what the site offers developers and that it is free. */
export const softwareNode = () => ({
  "@type": "SoftwareApplication",
  "@id": `${SITE}/#mcp`,
  name: "Internet Aesthetics MCP server and API",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  url: `${SITE}/mcp/`,
  description: "A free, keyless remote MCP server, JSON API and agent skill for every style in Internet Aesthetics: search styles, read entries with palettes and type, get real references and prompts, match palettes and compare styles.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher,
});

export const crumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

export const page = (type: string, path: string, name: string, description: string, extra: object = {}) => ({
  "@type": type,
  "@id": abs(path),
  url: abs(path),
  name,
  description,
  isPartOf: site,
  inLanguage: "en",
  dateModified: UPDATED,
  ...extra,
});

export const term = (a: Aesthetic) => ({
  "@type": "DefinedTerm",
  "@id": `${abs(`/aesthetics/${a.id}/`)}#term`,
  name: a.name,
  ...(a.aliases.length ? { alternateName: a.aliases } : {}),
  description: a.summary,
  url: abs(`/aesthetics/${a.id}/`),
  inDefinedTermSet: termSet,
  termCode: a.id,
});

export const termSetNode = (ids: Aesthetic[]) => ({
  "@type": "DefinedTermSet",
  "@id": termSet["@id"],
  name: "Internet aesthetics",
  url: abs("/aesthetics/"),
  hasDefinedTerm: ids.map((a) => ({ "@id": `${abs(`/aesthetics/${a.id}/`)}#term` })),
});

export const itemList = (path: string, list: Aesthetic[]) => ({
  "@type": "ItemList",
  "@id": `${abs(path)}#list`,
  numberOfItems: list.length,
  itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/aesthetics/${a.id}/`), name: a.name })),
});

export const imageNode = (r: Ref, src: string, width: number, height: number) => ({
  "@type": "ImageObject",
  "@id": `${SITE}/#ref-${r.id}`,
  contentUrl: abs(src),
  width,
  height,
  name: r.title,
  ...(r.by ? { creator: { "@type": "Person", name: r.by }, creditText: r.by } : {}),
  ...(r.year ? { dateCreated: r.year } : {}),
  ...(licenceUrl(r) ? { license: licenceUrl(r) } : {}),
  acquireLicensePage: r.source,
  copyrightNotice: r.licence === "CC0" ? "CC0 1.0, no rights reserved" : r.licence,
});

/** A design reference as a cited work, so answer engines can see where the advice points. */
export const citation = (r: Inspiration) => ({
  "@type": r.kind === "website" ? "WebSite" : "CreativeWork",
  name: r.title,
  url: r.url,
  creator: { "@type": "Organization", name: r.maker },
  ...(r.year ? { dateCreated: r.year } : {}),
});

export const familyName = (a: Aesthetic) => familyById.get(a.family)?.name ?? "";
