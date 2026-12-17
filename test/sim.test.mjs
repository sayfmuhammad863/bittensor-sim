import { test } from "node:test";
import assert from "node:assert/strict";
import { runEpoch, weightedMedian, flagCopiers, sybilGain } from "../src/sim.mjs";

const honest = [
  { stake: 50, weights: [0.6, 0.3, 0.1] },
  { stake: 30, weights: [0.5, 0.4, 0.1] },
  { stake: 20, weights: [0.7, 0.2, 0.1] },
];

test("emissions sum to pool and rank best miner first", () => {
  const r = runEpoch(honest, 3, 100);
  assert.ok(Math.abs(r.minerEmissions.reduce((a, b) => a + b, 0) - 100) < 1e-9);
  assert.ok(r.minerEmissions[0] > r.minerEmissions[1]);
  assert.ok(r.minerEmissions[1] > r.minerEmissions[2]);
});

test("weighted median ignores a lone outlier validator", () => {
  assert.equal(weightedMedian([0.5, 0.55, 1.0], [50, 30, 5]), 0.5);
});

test("consensus clip caps a colluding validator inflating a bad miner", () => {
  const colluding = [...honest, { stake: 10, weights: [0, 0, 1] }];
  const r = runEpoch(colluding, 3, 100);
  assert.ok(r.minerEmissions[2] < 15, `bad miner got ${r.minerEmissions[2]}`);
  assert.ok(r.validatorScores[3] < r.validatorScores[0]);
});

test("weight-copying validators are flagged, honest ones are not", () => {
  const withCopier = [...honest, { stake: 10, weights: [0.6, 0.3, 0.1] }];
  assert.deepEqual(flagCopiers(withCopier), [[0, 3]]);
  assert.deepEqual(flagCopiers(honest), []);
});

test("sybil split of a miner identity gains ~nothing", () => {
  const gain = sybilGain(honest, 0, 5);
  assert.ok(Math.abs(gain) < 0.02, `sybil gain ${gain}`);
});
