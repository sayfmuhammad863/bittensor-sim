import { test } from "node:test";
import assert from "node:assert/strict";
import { fuzzEpochs, checkInvariants } from "../src/fuzz.mjs";

test("500 seeded random epochs keep emission/bounds invariants", () => {
  const { epochs, violations } = fuzzEpochs({ seed: 42, epochs: 500 });
  assert.equal(epochs, 500);
  assert.deepEqual(violations, []);
});

test("fuzz is deterministic for a fixed seed", () => {
  assert.deepEqual(fuzzEpochs({ seed: 7, epochs: 50 }), fuzzEpochs({ seed: 7, epochs: 50 }));
});

test("single validator: consensus follows it, pool still conserved", () => {
  const violations = checkInvariants([{ stake: 10, weights: [3, 1] }], 2, 100);
  assert.deepEqual(violations, []);
});
