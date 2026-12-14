// Shared by every page: spotlight search, copy buttons, link analytics. The search index loads when the search field is
// hovered or focused, or on first open, whichever comes first.
import { index, marks, norm, rank, type Hit, type Item } from "./find.ts";
import { entryId, settle, track } from "./track.ts";
import { compact } from "../lib/format.ts";

// the star count, live: the page shows the build's number, then GitHub's current one (worker/stars.ts, a minute old at most)
const starCounts = document.querySelectorAll<HTMLElement>("[data-stars]");
if (starCounts.length)
  fetch("/api/stars", { priority: "low" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { stars?: number } | null) => {
      const n = j?.stars;
      if (typeof n !== "number") return;
      for (const el of starCounts) {
        el.textContent = compact(n);
        el.closest<HTMLElement>("[hidden]")?.removeAttribute("hidden");
      }
      document.querySelector(".mb .gh")?.setAttribute("aria-label", `Star internet aesthetics on GitHub, ${n} ${n === 1 ? "star" : "stars"}`);
    })
    .catch(() => {});

// the search hint names the shortcut this keyboard has
if (!/mac|iphone|ipad/i.test(navigator.platform)) document.querySelectorAll(".mb kbd").forEach((k) => (k.textContent = "ctrl k"));

// ---- spotlight search ----
type Look = { i: string; n: string; e: string; m?: string; t: string; s?: string; a?: string[]; y?: number };
type Row = { item: Item; alias?: string };
const PAGES: [string, string, string][] = [
  ["all aesthetics", "/aesthetics/", "browse collection everything list"],
  ["timeline", "/aesthetics/timeline/", "history years decades dates chart"],
  ["identify an image", "/identify/", "photo picture upload screenshot what aesthetic is this"],
  ["compare", "/compare/", "versus vs difference pairs mixed up"],
  ["for agents", "/agents/", "api json markdown llms txt mcp skill agents developers"],
  ["about", "/about/", "contact suggest rights licence takedown email image rights"],
];
const sd = document.getElementById("sd") as HTMLDialogElement;
const sq = document.getElementById("sq") as HTMLInputElement;
const sr = document.getElementById("sr")!;
const cnt = sd.querySelector<HTMLElement>(".cnt")!;
const sst = document.getElementById("sst")!;
const here = document.body.dataset.entry;
const pages: Item[] = PAGES.map(([name, href, words]) => ({ kind: "page", id: href, name, href, sub: "", aliases: [], words }));
const families: Item[] = (JSON.parse(sd.dataset.families ?? "[]") as [string, string, number][]).map(([id, name, n]) => ({ kind: "family", id, name, href: `/aesthetics/${id}/`, sub: `family of ${n}`, aliases: [], words: "family" }));

let looks: Item[] = [];
let all: ReturnType<typeof index> | null = null;
let loading: Promise<void> | null = null;
let failed = false;
let opts: HTMLAnchorElement[] = [];
let sel = 0;
let say = 0;

// one request at a time; a failed one is forgotten so the next open or "try again" starts afresh
const load = (trigger: string) => {
  if (loading) return loading;
  failed = false;
  const t0 = performance.now();
  return (loading = fetch("/search.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d: Look[]) => {
      looks = d.map((x) => ({ kind: "look", id: x.i, name: x.n, href: `/aesthetics/${x.i}/`, sub: x.y ? `${Math.floor(x.y / 10) * 10}s` : x.e, aliases: x.a ?? [], words: x.t, more: x.s, m: x.m }));
      all = index([...looks, ...families, ...pages]);
      track("search_index_loaded", { trigger, duration_ms: Math.round(performance.now() - t0), dialog_open: sd.open });
    })
    .catch((status) => {
      loading = null;
      failed = true;
      track("search_index_failed", { trigger, status: typeof status === "number" ? status : String(status), duration_ms: Math.round(performance.now() - t0) });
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
const icon = (it: Item) => (it.kind === "look" ? `<img class="ic" src="${it.m}" alt="" width="24" height="24" decoding="async">` : `<span class="ic ${it.kind}"></span>`);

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
    sr.innerHTML = failed ? `<div class="state">search didn't load. <button type="button" class="retry">try again</button></div>` : `<div class="state wait">loading</div>`;
    opts = [];
    cnt.textContent = "";
    return select(0);
  }
  const hits = norm(q) ? rank(all, q) : [];
  let k = 0;
  sr.innerHTML =
    groups(q, hits)
      .filter(([, rows]) => rows.length)
      .map(([label, rows], g) => `<div role="group" aria-labelledby="sg${g}"><div class="gh" id="sg${g}" role="presentation">${label}</div>${rows.map(({ item, alias }) => `<a class="opt" role="option" id="so${k++}" href="${item.href}" tabindex="-1" aria-selected="false" data-kind="${item.kind}" data-id="${esc(item.id)}" data-g="${label}"${alias ? ` data-alias="${esc(alias)}"` : ""}>${icon(item)}<span class="nm">${mark(item.name, alias ? "" : q)}</span><span class="sub">${esc(alias ? `also called ${alias}` : item.sub)}</span><kbd class="ret" aria-hidden="true">↵</kbd></a>`).join("")}</div>`)
      .join("") || `<div class="state">nothing for “${esc(q.trim())}”. <a href="/aesthetics/">browse all</a> or <a href="/submit/?type=look">suggest it</a></div>`;
  opts = [...sr.querySelectorAll<HTMLAnchorElement>(".opt")];
  select(Math.min(sel, opts.length - 1));
  const n = hits.length;
  cnt.textContent = norm(q) ? (n ? `${n} ${n === 1 ? "match" : "matches"}` : "") : `${looks.length} styles`;
  clearTimeout(say);
  say = window.setTimeout(() => (sst.textContent = norm(q) ? (n ? `${n} ${n === 1 ? "result" : "results"}` : "no results") : ""), 400);
  visit.results = n;
  if (norm(q))
    pause(() => {
      visit.queries++;
      track("search_query", { query: q.trim(), query_length: q.trim().length, results: n, has_results: n > 0, top_id: hits[0]?.item.id ?? null, top_kind: hits[0]?.item.kind ?? null, top_alias: hits[0]?.alias ?? null, groups: [...new Set(hits.slice(0, 13).map((h) => h.item.kind))] });
    });
};

// one visit to the dialog, for analytics: how it opened, what was typed, how it ended
const pause = settle(700);
let visit = { via: "", at: 0, queries: 0, results: 0, chose: false };
const opened = (o: HTMLAnchorElement, via: string) => {
  visit.chose = true;
  track("search_result_opened", { via, query: sq.value.trim() || null, position: opts.indexOf(o), kind: o.dataset.kind, id: o.dataset.id, group: o.dataset.g, alias: o.dataset.alias ?? null, href: o.getAttribute("href") });
};

// keyboard opens appear at once; pointer opens get a short fade
const open = (via: string) => {
  if (sd.open) return;
  sd.dataset.motion = via === "click" ? "soft" : "none";
  sq.value = "";
  sel = 0;
  visit = { via, at: performance.now(), queries: 0, results: 0, chose: false };
  sd.showModal();
  load("open");
  draw();
  track("search_opened", { via, index_ready: !!all });
};
// every close reports once, whatever closed it; anything without a reason was the browser's own esc handling
let reason = "escape";
const shut = (instant: boolean, why: string) => {
  if (!sd.open) return;
  sd.dataset.motion = instant ? "none" : "soft";
  reason = why;
  sd.close();
};
sd.addEventListener("close", () => {
  track("search_closed", { reason, opened_via: visit.via, open_ms: Math.round(performance.now() - visit.at), last_query: sq.value.trim() || null, queries: visit.queries, results: visit.results, chose_result: visit.chose });
  reason = "escape";
});
const go = (o: HTMLAnchorElement, tab: boolean) => {
  opened(o, tab ? "new_tab" : "enter");
  if (tab) return void window.open(o.href, "_blank", "noopener");
  shut(true, "opened_result");
  location.href = o.href;
};
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

const trigger = document.getElementById("sopen");
trigger?.addEventListener("click", (e) => {
  e.preventDefault();
  open(e.detail === 0 ? "keyboard_link" : "click");
});
for (const t of ["pointerenter", "focus", "touchstart"]) trigger?.addEventListener(t, () => void load(t), { passive: true });
sd.querySelector(".sx")!.addEventListener("click", () => shut(false, "close_button"));
sd.addEventListener("click", (e) => {
  const t = e.target as Element;
  if (t === sd) return shut(false, "backdrop");
  if (t.closest(".retry")) {
    track("search_retry");
    load("retry");
    draw();
    sq.focus();
  }
});
// a plain click on a result closes search at once, so back never returns to an open dialog
sr.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("a");
  if (!a) return;
  const plain = !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0;
  if (a.classList.contains("opt")) opened(a as HTMLAnchorElement, plain ? "click" : "new_tab_click");
  else track("search_empty_link", { href: a.getAttribute("href"), query: sq.value.trim() });
  if (plain) shut(true, "opened_result");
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
    track("search_cleared", { query: sq.value.trim() });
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
    sd.open ? shut(true, "shortcut") : open("shortcut");
  } else if (k === "/" && !sd.open && !typing(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    open("slash");
  } else if (sd.open && (k === "ArrowDown" || k === "ArrowUp")) {
    e.preventDefault();
    select(sel + (k === "ArrowDown" ? 1 : -1));
  } else if (sd.open && k === "Enter" && e.target === sq && opts[sel]) {
    e.preventDefault();
    go(opts[sel], e.metaKey || e.ctrlKey);
  }
});
addEventListener("pagehide", () => sd.open && shut(true, "left_page"));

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
  // what was copied: a palette hex, a prompt in one format, a curl line, the mcp setup, the agent instructions
  const what = b.closest(".pal") ? "palette_hex" : b.dataset.copyFrom?.startsWith("p-") ? "prompt" : (b.dataset.copyFrom ?? "command");
  const report = (ok: boolean) => track("copied", { what, ok, aesthetic_id: entryId(), prompt_format: what === "prompt" ? b.dataset.copyFrom!.slice(2) : null, value: what === "palette_hex" ? text : null, text: text.slice(0, 2000), text_length: text.length });
  // no clipboard outside secure pages or in some embedded views: say so instead of failing silently
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error("no clipboard"))).then(
    () => (show("copied"), report(true)),
    () => (show("select and copy"), report(false)),
  );
});

// links that leave the site: design references, wayback captures, wikimedia commons; and the contact address
const outbound = (e: MouseEvent) => {
  const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a) return;
  const place = a.closest(".mb") ? "menu_bar" : a.closest("footer") ? "footer" : "page";
  if (a.dataset.install) return track("mcp_install_clicked", { client: a.dataset.install, place, page: location.pathname });
  if (a.dataset.support) return track("support_link_clicked", { platform: a.dataset.support, place, page: location.pathname, new_tab: e.metaKey || e.ctrlKey || e.button === 1 });
  if (a.protocol === "mailto:") return track("email_link_clicked", { address: a.href.slice(7), place });
  if (!/^https?:$/.test(a.protocol) || a.host === location.host) return;
  const host = a.hostname.replace(/^www\./, "");
  const kind = host === "github.com" ? "github" : host === "web.archive.org" ? "wayback" : host.endsWith("wikimedia.org") ? "wikimedia" : a.closest(".drefs") ? "design_reference" : "other";
  track("outbound_link_clicked", { url: a.href, host, kind, place: a.closest(".mb") ? "menu_bar" : a.closest("footer") ? "footer" : "page", text: (a.textContent ?? "").trim().slice(0, 120), aesthetic_id: entryId(), button: e.button, new_tab: e.metaKey || e.ctrlKey || e.button === 1 || a.target === "_blank" });
};
document.addEventListener("click", outbound, true);
document.addEventListener("auxclick", outbound, true);
