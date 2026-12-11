// Shared by every page: clock, spotlight search, copy buttons. The search index loads when the search field is
// hovered or focused, or on first open, whichever comes first.
import { index, marks, norm, rank, type Hit, type Item } from "./find.ts";

const clock = document.getElementById("clock");
const tick = () => {
  if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toLowerCase();
};
tick();
setInterval(tick, 20000);

// the search hint names the shortcut this keyboard has
if (!/mac|iphone|ipad/i.test(navigator.platform)) document.querySelectorAll(".mb kbd").forEach((k) => (k.textContent = "ctrl k"));

// ---- spotlight search ----
type Look = { i: string; n: string; e: string; p: string[]; t: string; a?: string[]; y?: number };
type Row = { item: Item; alias?: string };
const PAGES: [string, string, string][] = [
  ["all aesthetics", "/aesthetics/", "browse collection everything list"],
  ["timeline", "/aesthetics/timeline/", "history years decades dates chart"],
  ["identify an image", "/identify/", "photo picture upload screenshot what aesthetic is this"],
  ["compare", "/compare/", "versus vs difference pairs mixed up"],
  ["api and agent files", "/developers/", "json markdown llms txt agents developers"],
  ["about and image rights", "/about/", "contact suggest rights licence takedown email"],
];
const sd = document.getElementById("sd") as HTMLDialogElement;
const sq = document.getElementById("sq") as HTMLInputElement;
const sr = document.getElementById("sr")!;
const cnt = sd.querySelector<HTMLElement>(".cnt")!;
const sst = document.getElementById("sst")!;
const here = document.body.dataset.entry;
const pages: Item[] = PAGES.map(([name, href, words]) => ({ kind: "page", id: href, name, href, sub: "", aliases: [], words }));
const families: Item[] = (JSON.parse(sd.dataset.families ?? "[]") as [string, string, number][]).map(([id, name, n]) => ({ kind: "family", id, name, href: `/families/${id}/`, sub: `family of ${n}`, aliases: [], words: "family" }));

let looks: Item[] = [];
let all: ReturnType<typeof index> | null = null;
let loading: Promise<void> | null = null;
let failed = false;
let opts: HTMLAnchorElement[] = [];
let sel = 0;
let say = 0;

// one request at a time; a failed one is forgotten so the next open or "try again" starts afresh
const load = () => {
  if (loading) return loading;
  failed = false;
  return (loading = fetch("/search.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d: Look[]) => {
      looks = d.map((x) => ({ kind: "look", id: x.i, name: x.n, href: `/aesthetics/${x.i}/`, sub: x.y ? `${Math.floor(x.y / 10) * 10}s` : x.e, aliases: x.a ?? [], words: x.t, p: x.p }));
      all = index([...looks, ...families, ...pages]);
    })
    .catch(() => {
      loading = null;
      failed = true;
    })
    .finally(() => sd.open && draw()));
};

// looks you opened, newest first, kept in this browser only
const RECENT = "ia:recent";
const recent = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
if (here)
  try {
    localStorage.setItem(RECENT, JSON.stringify([here, ...recent().filter((x) => x !== here)].slice(0, 6)));
  } catch {}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mark = (name: string, q: string) => {
  let out = "", at = 0;
  for (const [s, e] of marks(name, q)) {
    out += `${esc(name.slice(at, s))}<b>${esc(name.slice(s, e))}</b>`;
    at = e;
  }
  return out + esc(name.slice(at));
};
const icon = (it: Item) => (it.kind === "look" ? `<span class="ic" style="background:linear-gradient(135deg,${it.p!.join(",")})"></span>` : `<span class="ic ${it.kind}"></span>`);

// with no query: recent looks, popular looks, the main pages. With one: each kind in its own group, best group first
const groups = (q: string, hits: Hit[]): [string, Row[]][] => {
  if (!norm(q)) {
    const byId = new Map(looks.map((l) => [l.id, l]));
    const mine = recent().filter((id) => id !== here).flatMap((id) => byId.get(id) ?? []).slice(0, 3);
    const popular = looks.filter((l) => l.id !== here && !mine.includes(l)).slice(0, 6 - mine.length);
    return [["recent", mine.map((item) => ({ item }))], ["popular", popular.map((item) => ({ item }))], ["pages", pages.slice(1, 4).map((item) => ({ item }))]];
  }
  const kinds: [Item["kind"], string, number][] = [["look", "aesthetics", 7], ["family", "families", 3], ["page", "pages", 3]];
  const found = kinds.map(([kind, label, n]) => ({ label, top: hits.filter((h) => h.item.kind === kind).slice(0, n) }));
  return found.sort((x, y) => (y.top[0]?.score ?? 0) - (x.top[0]?.score ?? 0)).map(({ label, top }) => [label, top]);
};

const select = (k: number, scroll = true) => {
  if (!opts.length) return sq.removeAttribute("aria-activedescendant");
  sel = (k + opts.length) % opts.length;
  opts.forEach((o, i) => o.setAttribute("aria-selected", String(i === sel)));
  sq.setAttribute("aria-activedescendant", opts[sel].id);
  if (scroll) sel === 0 ? (sr.scrollTop = 0) : opts[sel].scrollIntoView({ block: "nearest" });
};

const draw = () => {
  const q = sq.value;
  if (!all) {
    sr.innerHTML = failed ? `<div class="state">the index didn't load. <button type="button" class="retry">try again</button></div>` : `<div class="state wait">loading the index</div>`;
    opts = [];
    cnt.textContent = "";
    return select(0);
  }
  const hits = norm(q) ? rank(all, q) : [];
  let k = 0;
  sr.innerHTML =
    groups(q, hits)
      .filter(([, rows]) => rows.length)
      .map(([label, rows], g) => `<div role="group" aria-labelledby="sg${g}"><div class="gh" id="sg${g}" role="presentation">${label}</div>${rows.map(({ item, alias }) => `<a class="opt" role="option" id="so${k++}" href="${item.href}" tabindex="-1" aria-selected="false">${icon(item)}<span class="nm">${mark(item.name, alias ? "" : q)}</span><span class="sub">${esc(alias ? `also called ${alias}` : item.sub)}</span><kbd class="ret" aria-hidden="true">↵</kbd></a>`).join("")}</div>`)
      .join("") || `<div class="state">nothing for “${esc(q.trim())}” yet. <a href="/aesthetics/">browse all</a> or <a href="/about/#contact">suggest it</a></div>`;
  opts = [...sr.querySelectorAll<HTMLAnchorElement>(".opt")];
  select(Math.min(sel, opts.length - 1));
  const n = hits.length;
  cnt.textContent = norm(q) ? (n ? `${n} ${n === 1 ? "match" : "matches"}` : "") : `${looks.length} looks`;
  clearTimeout(say);
  say = window.setTimeout(() => (sst.textContent = norm(q) ? (n ? `${n} ${n === 1 ? "result" : "results"}` : "no results") : ""), 400);
};

// keyboard opens appear at once; pointer opens get a short fade
const open = (instant: boolean) => {
  if (sd.open) return;
  sd.dataset.motion = instant ? "none" : "soft";
  sq.value = "";
  sel = 0;
  sd.showModal();
  load();
  draw();
};
const shut = (instant: boolean) => {
  sd.dataset.motion = instant ? "none" : "soft";
  sd.close();
};
const go = (o: HTMLAnchorElement, tab: boolean) => {
  if (tab) return void window.open(o.href, "_blank", "noopener");
  shut(true);
  location.href = o.href;
};
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

const trigger = document.getElementById("sopen");
trigger?.addEventListener("click", (e) => {
  e.preventDefault();
  open(e.detail === 0);
});
for (const t of ["pointerenter", "focus", "touchstart"]) trigger?.addEventListener(t, () => void load(), { passive: true });
sd.querySelector(".sx")!.addEventListener("click", () => shut(false));
sd.addEventListener("click", (e) => {
  const t = e.target as Element;
  if (t === sd) return shut(false);
  if (t.closest(".retry")) {
    load();
    draw();
    sq.focus();
  }
});
// a plain click on a result closes search at once, so back never returns to an open dialog
sr.addEventListener("click", (e) => {
  if ((e.target as Element).closest("a") && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) shut(true);
});
// the pointer moves the selection too, so hover and the arrow keys never disagree
sr.addEventListener("pointermove", (e) => {
  const o = (e.target as Element).closest<HTMLAnchorElement>(".opt");
  if (o && o !== opts[sel]) select(opts.indexOf(o), false);
});
sq.addEventListener("input", () => {
  sel = 0;
  draw();
});
// esc clears the query first, then closes
sd.addEventListener("cancel", (e) => {
  if (sq.value) {
    e.preventDefault();
    sq.value = "";
    sel = 0;
    draw();
  } else sd.dataset.motion = "none";
});
document.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  const k = e.key;
  if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === "k") {
    e.preventDefault();
    sd.open ? shut(true) : open(true);
  } else if (k === "/" && !sd.open && !typing(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    open(true);
  } else if (sd.open && (k === "ArrowDown" || k === "ArrowUp")) {
    e.preventDefault();
    select(sel + (k === "ArrowDown" ? 1 : -1));
  } else if (sd.open && k === "Enter" && e.target === sq && opts[sel]) {
    e.preventDefault();
    go(opts[sel], e.metaKey || e.ctrlKey);
  }
});
addEventListener("pagehide", () => sd.open && shut(true));

// .copy[data-copy-from] copies that element's text; .copy[data-copy] copies the attribute.
// The button keeps its width while it says "copied", and a second click never makes "copied" the resting label.
const timers = new WeakMap<HTMLElement, number>();
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLElement>(".copy");
  if (!b) return;
  const from = b.dataset.copyFrom ? document.getElementById(b.dataset.copyFrom) : null;
  const text = from ? from.innerText : (b.dataset.copy ?? "");
  const label = b.querySelector("span") ?? b;
  b.dataset.label ??= label.textContent ?? "";
  if (label === b && !timers.has(b)) b.style.minWidth = `${b.offsetWidth}px`;
  clearTimeout(timers.get(b));
  const show = (s: string) => {
    label.textContent = s;
    timers.set(b, window.setTimeout(() => {
      label.textContent = b.dataset.label!;
      b.style.minWidth = "";
      timers.delete(b);
    }, 1300));
  };
  navigator.clipboard.writeText(text).then(() => show("copied"), () => show("select and copy"));
});
