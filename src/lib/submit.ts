// Submissions: the four forms people fill in, on GitHub (issue forms, written by scripts/forms.ts) or on /submit/
// (the Worker files the same issue). One definition here, so the forms, the issue text, the bot that reads it
// (scripts/submissions.ts) and the Worker never drift apart.
export const REPO = "ankushKun/internetaesthetics.com";
/** Cloudflare Turnstile site key for /submit/ (public by design): the "internetaesthetics.com submissions" widget, made
 *  with `cf turnstile widgets create`, accepting internetaesthetics.com only. The dev server uses Cloudflare's always-pass
 *  test key. Empty would make the form hand off to GitHub, filled in. */
export const TURNSTILE_SITE_KEY = (import.meta as { env?: { DEV?: boolean } }).env?.DEV ? "1x00000000000000000000AA" : "0x4AAAAAAGse3mV4qoYur7gz";

export const KINDS = ["website", "app", "product", "print", "poster", "album", "film", "brand", "game"] as const;

export type Field = {
  id: string;
  label: string;
  /** checks: a list of statements to tick, every one required (GitHub's checkboxes) */
  type: "url" | "text" | "textarea" | "select" | "checks";
  required?: boolean;
  hint?: string;
  options?: readonly string[];
  max?: number;
  /** GitHub only: show the answer as a code block in this language */
  render?: string;
};
export type FormType = "reference" | "image" | "look" | "correction";
export type Form = { type: FormType; name: string; about: string; label: string; title: (v: Values) => string; fields: Field[] };
export type Values = Record<string, string>;

const look: Field = { id: "look", label: "Style", type: "text", required: true, hint: "the style's id from its address, like frutiger-aero", max: 60 };
const credit: Field = { id: "credit", label: "Credit me as", type: "text", hint: "a name or @handle, shown as suggested by", max: 60 };
const before = (...options: string[]): Field => ({ id: "checks", label: "Before you send", type: "checks", required: true, options });
const NEW = "It isn't already on the style's page";
const PEOPLE = "A human made this, not an image generator";

export const FORMS: Form[] = [
  {
    type: "reference",
    name: "Website or design work",
    about: "A site, app, product, print, poster, album, film, brand or game that shows a style",
    label: "reference",
    title: (v) => `${v.title || "Reference"} (${v.look || "style"})`,
    fields: [
      { id: "url", label: "Link", type: "url", required: true, hint: "the page that shows the work; a Wayback Machine link is fine for old sites", max: 500 },
      look,
      { id: "title", label: "Title", type: "text", required: true, hint: "what it is, like Windows Vista product page", max: 120 },
      { id: "maker", label: "Made by", type: "text", required: true, hint: "studio, company or person", max: 120 },
      { id: "year", label: "Year", type: "text", max: 20 },
      { id: "kind", label: "Kind", type: "select", required: true, options: KINDS },
      { id: "look_for", label: "What to look for", type: "textarea", required: true, hint: "one concrete line: the palette, type or layout detail that makes it this style", max: 400 },
      credit,
      before(NEW, "The link is the maker's own page or the original publication, not a repost", PEOPLE),
    ],
  },
  {
    type: "image",
    name: "Image",
    about: "A photo, painting, scan or illustration in a style, with its maker and source",
    label: "image",
    title: (v) => `${v.title || "Image"} (${v.look || "style"})`,
    fields: [
      { id: "image", label: "Image link", type: "url", required: true, hint: "a direct link to the image file", max: 500 },
      { id: "source", label: "Source page", type: "url", required: true, hint: "where the image is published with its credit", max: 500 },
      look,
      { id: "title", label: "Title", type: "text", required: true, max: 120 },
      { id: "maker", label: "Made by", type: "text", required: true, hint: "photographer, artist or studio", max: 120 },
      { id: "year", label: "Year", type: "text", max: 20 },
      { id: "licence", label: "Licence", type: "text", required: true, hint: "like public domain, CC0, CC BY 4.0 or all rights reserved", max: 80 },
      credit,
      before(NEW, "The source page names the maker and the licence", PEOPLE),
    ],
  },
  {
    type: "look",
    name: "New style",
    about: "A named style the collection is missing",
    label: "new-style",
    title: (v) => `New style: ${v.name || "unnamed"}`,
    fields: [
      { id: "name", label: "Name", type: "text", required: true, max: 80 },
      { id: "aliases", label: "Other names", type: "text", max: 200 },
      { id: "era", label: "Era", type: "text", required: true, hint: "when it started and when it peaked", max: 80 },
      { id: "examples", label: "Examples", type: "textarea", required: true, hint: "three links to real work in the style, one per line", max: 1000 },
      { id: "difference", label: "How it differs", type: "textarea", required: true, hint: "what separates it from the closest style already here (if it is just another name for one, use correction instead)", max: 600 },
      credit,
      before("I searched the collection and it isn't there under another name"),
    ],
  },
  {
    type: "correction",
    name: "Correction",
    about: "Something wrong in a style: a date, a credit, a colour, a broken link",
    label: "correction",
    title: (v) => `Correction: ${v.look || "style"}`,
    fields: [
      look,
      { id: "problem", label: "What is wrong", type: "textarea", required: true, max: 1000 },
      { id: "fix_source", label: "Source", type: "url", hint: "a link that shows the right answer", max: 500 },
      before("I checked the style's page as it is today"),
    ],
  },
];
export const form = (type: string) => FORMS.find((f) => f.type === type);

const EMPTY = "_No response_";
/** A checklist the way GitHub writes it: one "- [X] statement" line per option. */
export const checklist = (options: readonly string[], ticked: (o: string) => boolean) => options.map((o) => `- [${ticked(o) ? "X" : " "}] ${o}`).join("\n");
const isTicked = (text: string, option: string) => text.split("\n").some((l) => /^- \[x\] /i.test(l.trim()) && l.trim().slice(6) === option);
/** The issue text GitHub writes for an issue form, so both ways in read the same. */
export const issueBody = (f: Form, v: Values) => f.fields.map((x) => `### ${x.label}\n\n${v[x.id]?.trim() || EMPTY}`).join("\n\n");
/** Read an issue back into values, by field label. */
export const parseIssue = (f: Form, body: string): Values => {
  const out: Values = {};
  for (const part of body.replace(/\r/g, "").split(/^### /m).slice(1)) {
    const nl = part.indexOf("\n");
    const field = f.fields.find((x) => x.label === part.slice(0, nl).trim());
    const value = part.slice(nl + 1).trim();
    if (field) out[field.id] = value === EMPTY ? "" : value;
  }
  return out;
};

const isUrl = (s: string) => {
  try {
    return /^https?:$/.test(new URL(s).protocol);
  } catch {
    return false;
  }
};
/** What is missing or wrong, in plain words. lookIds: every look's id, to check the look field. */
export const problems = (f: Form, v: Values, lookIds: Set<string>) => {
  const out: string[] = [];
  for (const x of f.fields) {
    const s = v[x.id]?.trim() ?? "";
    if (x.type === "checks") {
      const open = x.options!.filter((o) => !isTicked(s, o));
      if (open.length) out.push(`Please confirm: ${open.join("; ")}`);
      continue;
    }
    if (!s) {
      if (x.required) out.push(`${x.label} is missing`);
      continue;
    }
    if (x.max && s.length > x.max) out.push(`${x.label} is longer than ${x.max} characters`);
    if (x.type === "url" && !isUrl(s)) out.push(`${x.label} is not a web link`);
    if (x.options && !x.options.includes(s)) out.push(`${x.label} must be one of ${x.options.join(", ")}`);
    if (x.id === "look" && !lookIds.has(s)) out.push(`Style "${s}" is not in the collection; use the id from its address, like frutiger-aero`);
  }
  return out;
};

/** A link a person can open to file the issue on GitHub, with fields filled in (GitHub fills text fields by id). */
export const githubUrl = (type: FormType, fill: Values = {}) => {
  const q = new URLSearchParams({ template: `${type}.yml`, ...fill });
  return `https://github.com/${REPO}/issues/new?${q}`;
};

/** Hosts that usually repost other people's work: the bot asks for the maker's own page instead. */
export const REPOST_HOSTS = ["pinterest.", "fandom.com", "reddit.com", "redd.it", "tumblr.com", "instagram.com", "tiktok.com", "x.com", "twitter.com", "weheartit.com"];
export const isRepost = (url: string) => {
  try {
    const h = new URL(url).hostname.replace(/^www\./, "");
    return REPOST_HOSTS.some((r) => (r.endsWith(".") ? h.startsWith(r) || h.includes(`.${r}`) : h === r || h.endsWith(`.${r}`)));
  } catch {
    return false;
  }
};
/** A link reduced to compare with the ones already in the collection: no scheme, www, Wayback prefix or trailing slash. */
export const sameLink = (url: string) =>
  url
    .trim()
    .replace(/^https?:\/\/web\.archive\.org\/web\/\d+[a-z_]*\//i, "")
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/:(80|443)(?=\/|$)/, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .toLowerCase();
