import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runScenario } from '../src/scenarios.mjs';

test('honest: emissions conserve pool, no copiers', () => {
  const r = runScenario('honest');
  assert.ok(Math.abs(r.minerEmissions.reduce((a, b) => a + b, 0) - 100) < 0.05);
  assert.deepEqual(r.copierPairs, []);
});
test('collusion: miner2 capped below colluder stake share push', () => {
  const r = runScenario('collusion');
  assert.ok(r.minerEmissions[2] < 60, `miner2=${r.minerEmissions[2]}`);
});
test('copier: exact copy pair flagged', () => {
  assert.deepEqual(runScenario('copier').copierPairs, [[0, 2]]);
});
test('sybil gain near zero in honest scenario', () => {
  assert.ok(Math.abs(runScenario('honest').sybilGainMiner0x4) < 0.05);
});
