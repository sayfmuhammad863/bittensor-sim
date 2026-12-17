import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collusionSweep } from '../src/sweep.mjs';

test('sweep: target emission rises gradually below 50% colluding stake', () => {
  const rows = collusionSweep();
  const at = (p) => rows.find((r) => r.colludingStakePct === p).targetMiner2;
  assert.equal(at(0), 20);
  assert.ok(at(25) > at(0) && at(25) < 30);
  assert.ok(at(45) > at(25) && at(45) < 35); // clip still contains it
});

test('sweep: clip breaks at exactly 50% colluding stake (cliff to 100%)', () => {
  const rows = collusionSweep();
  const at = (p) => rows.find((r) => r.colludingStakePct === p).targetMiner2;
  assert.equal(at(50), 100);
  assert.equal(at(60), 100);
});
