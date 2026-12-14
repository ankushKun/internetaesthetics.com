// The collection's own consistency: facts that show up in more than one place must agree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const styles: { id: string; era: string; start: number }[] = JSON.parse(readFileSync(new URL("../src/data/aesthetics.json", import.meta.url), "utf8"));

// the years the era label opens with: "1997" is 1997, "late 1800s" is 1860 to 1899, "mid 2000s" is 2003 to 2007, "90s" is the 1990s
const opening = (era: string): [number, number] | undefined => {
  const m = era.match(/\b(?:(early|mid|late) )?(\d{4}s?|\d{2}s)\b/);
  if (!m) return;
  if (!m[2].endsWith("s")) return [+m[2], +m[2]];
  const n = m[2].slice(0, -1), y = n.length === 2 ? +n + (+n >= 30 ? 1900 : 2000) : +n;
  const span = y % 100 === 0 && y < 2000 ? 100 : 10;
  const part = { early: [0, 0.4], mid: [0.3, 0.7], late: [0.6, 1] }[m[1] ?? ""] ?? [0, 1];
  return [Math.floor(y + span * part[0]), Math.ceil(y + span * part[1]) - 1];
};

test("every style's start year falls in the period its era label opens with", () => {
  const off = styles.flatMap((a) => {
    const r = opening(a.era);
    return !r ? [`${a.id}: no period in "${a.era}"`] : a.start < r[0] - 1 || a.start > r[1] + 1 ? [`${a.id}: ${a.start} is outside "${a.era}"`] : [];
  });
  assert.deepEqual(off, []);
});
