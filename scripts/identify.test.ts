// The identifier's scoring: what a probability means to a reader, the ranking, and the weights file format.
import { test } from "node:test";
import assert from "node:assert/strict";
import { bandOf, rank, fromHalf, toHalf } from "../src/lib/identify.ts";

test("a top probability reads as likely, could be, or no clear match", () => {
  assert.equal(bandOf(0.62), "likely");
  assert.equal(bandOf(0.5), "likely");
  assert.equal(bandOf(0.31), "maybe");
  assert.equal(bandOf(0.2), "maybe");
  assert.equal(bandOf(0.12), "unclear");
});

test("an image that matches one style's weights ranks it first, with probabilities that sum to one", () => {
  const dim = 3, W = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  const top = rank(W, dim, new Float32Array([0, 1, 0]), 40, 3);
  assert.equal(top[0][0], 1);
  assert.ok(top[0][1] > 0.99);
  assert.ok(Math.abs(top.reduce((s, [, p]) => s + p, 0) - 1) < 1e-6);
});

test("weights survive the half-precision file round trip", () => {
  const w = new Float32Array([1, -2, 0.5, 0.0123, -0.333]);
  const back = fromHalf(toHalf(w));
  for (let i = 0; i < w.length; i++) assert.ok(Math.abs(back[i] - w[i]) < 1e-3, `${w[i]} came back as ${back[i]}`);
});

test("the answer says how sure it is in words", async () => {
  const { verdict } = await import("../src/lib/identify.ts");
  assert.equal(verdict("Frutiger Aero", 0.7), "likely frutiger aero");
  assert.equal(verdict("Frutiger Aero", 0.3), "could be frutiger aero");
  assert.equal(verdict("Frutiger Aero", 0.1), "no clear match");
});
