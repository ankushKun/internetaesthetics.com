// Ranking for the spotlight search. Pure, so it runs in the page and in node's test runner.
/** more: words from the summary and the design references, which count less than the look's own */
export type Item = { kind: "look" | "family" | "page"; id: string; name: string; href: string; sub: string; aliases: string[]; words: string; more?: string; m?: string };
/** alias: the alias that matched, when the name itself did not */
export type Hit = { item: Item; score: number; alias?: string };
type Name = { name: string; c: string; w: string[] };
type Indexed = Item & Name & { a: Name[]; all: string[]; also: string[] };

/** lowercase, accents and punctuation gone, single spaces: "CRT / VHS" is "crt vhs" */
export const norm = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const compact = (s: string) => s.replace(/ /g, "");
const named = (name: string): Name => {
  const n = norm(name);
  return { name, c: compact(n), w: n.split(" ") };
};

export const index = (items: Item[]): Indexed[] =>
  items.map((it) => {
    const own = named(it.name);
    const a = it.aliases.map(named);
    return { ...it, ...own, name: it.name, a, all: [...new Set([...own.w, ...a.flatMap((x) => x.w), ...norm(it.words).split(" ")])], also: norm(it.more ?? "").split(" ") };
  });

// "90s" is also "1990s", "00s" is also "2000s"
const forms = (q: string) => {
  const d = q.match(/^(\d)0s$/)?.[1];
  return d ? [q, (+d >= 2 ? "19" : "20") + q] : [q];
};
const starts = (words: string[], q: string) => words.some((x) => x.startsWith(q));

// edits between two short strings, a swap of neighbours counting as one
const edits = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
};
// how far a typed word is from a name word: 0 when it starts it, one slip allowed from 4 letters, two from 7
const near = (q: string, x: string) => {
  if (x.startsWith(q)) return 0;
  if (q.length < 4) return Infinity;
  const d = Math.min(edits(q, x), edits(q, x.slice(0, q.length)), edits(q, x.slice(0, q.length + 1)));
  return d <= (q.length >= 7 ? 2 : 1) ? d : Infinity;
};

const score = (it: Indexed, qc: string, qw: string[]): [number, string?] => {
  if (it.c === qc) return [1000];
  if (it.c.startsWith(qc)) return [900]; // ties keep the collection's popularity order
  if (qw.every((q) => starts(it.w, q))) return [700];
  for (const a of it.a) if (a.c === qc) return [650, a.name];
  for (const a of it.a) if (a.c.startsWith(qc) || qw.every((q) => starts(a.w, q))) return [600, a.name];
  if (qc.length >= 3 && it.c.includes(qc)) return [400];
  if (qw.every((q) => q.length >= 2 && forms(q).some((f) => starts(it.all, f)))) return [100 + qw.filter((q) => starts(it.w, q)).length * 10];
  if (qw.every((q) => q.length >= 2 && forms(q).some((f) => starts(it.all, f) || starts(it.also, f)))) return [95];
  // a guessed typo comes last, so it never pushes out a real match
  const slips = qw.reduce((t, q) => t + Math.min(...it.w.map((x) => near(q, x))), 0);
  return [slips < Infinity ? 90 - slips * 10 : 0];
};

export const rank = (items: Indexed[], query: string): Hit[] => {
  const qn = norm(query);
  if (!qn) return [];
  const qc = compact(qn), qw = qn.split(" ");
  return items
    .map((item, i) => {
      const [s, alias] = score(item, qc, qw);
      return { item, score: s, alias, i };
    })
    .filter((h) => h.score > 0)
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .map(({ item, score, alias }) => (alias ? { item, score, alias } : { item, score }));
};

/** where the typed text sits in a name, as [start, end) ranges; empty when only a typo or an alias matched */
export const marks = (name: string, query: string): [number, number][] => {
  const qn = norm(query);
  if (!qn) return [];
  // the name's letters and digits run together, each remembering where it sits in the name
  let c = "";
  const at: number[] = [], heads: number[] = [];
  for (let i = 0; i < name.length; i++) {
    const ch = norm(name[i]);
    if (ch.length !== 1) continue;
    if (!at.length || at[at.length - 1] !== i - 1) heads.push(c.length);
    c += ch;
    at.push(i);
  }
  const find = (q: string) => heads.find((h) => c.startsWith(q, h)) ?? (q.length >= 3 ? c.indexOf(q) : -1);
  const span = (s: number, len: number): [number, number] => [at[s], at[s + len - 1] + 1];
  const whole = find(compact(qn));
  if (whole >= 0) return [span(whole, compact(qn).length)];
  const out: [number, number][] = [];
  for (const q of qn.split(" ")) {
    const s = find(q);
    if (s >= 0) out.push(span(s, q.length));
  }
  return out.sort((x, y) => x[0] - y[0]).filter((r, i, all) => i === 0 || r[0] >= all[i - 1][1]);
};
