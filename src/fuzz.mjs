// Deterministic fuzz harness: seeded random validator/miner sets checked
// against model invariants. Offline only — no chain, wallet, or TAO.
import { runEpoch } from "./sim.mjs";

// mulberry32: tiny seeded PRNG so fuzz runs are reproducible in CI/judging.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomValidators(rand, validatorCount, minerCount) {
  return Array.from({ length: validatorCount }, () => ({
    stake: 0.01 + rand() * 100,
    weights: Array.from({ length: minerCount }, () => rand() ** 2),
  }));
}

// Returns a list of invariant violations (empty = pass) for one epoch.
export function checkInvariants(validators, minerCount, pool = 100) {
  const { consensus, minerEmissions, validatorScores } = runEpoch(validators, minerCount, pool);
  const violations = [];
  const total = minerEmissions.reduce((a, b) => a + b, 0);
  if (Math.abs(total - pool) > 1e-6) violations.push(`emission sum ${total} != pool ${pool}`);
  minerEmissions.forEach((e, i) => {
    if (!(e >= 0 && e <= pool)) violations.push(`miner ${i} emission out of bounds: ${e}`);
  });
  consensus.forEach((c, i) => {
    if (!(c >= 0 && c <= 1)) violations.push(`consensus ${i} out of [0,1]: ${c}`);
  });
  validatorScores.forEach((s, i) => {
    if (!(s >= 0 && s <= 1)) violations.push(`validator ${i} score out of [0,1]: ${s}`);
  });
  return violations;
}

export function fuzzEpochs({ seed = 42, epochs = 500 } = {}) {
  const rand = mulberry32(seed);
  const violations = [];
  for (let e = 0; e < epochs; e++) {
    const minerCount = 2 + Math.floor(rand() * 11); // 2..12 miners
    const validatorCount = 1 + Math.floor(rand() * 15); // 1..15 validators
    const validators = randomValidators(rand, validatorCount, minerCount);
    for (const v of checkInvariants(validators, minerCount)) {
      violations.push(`epoch ${e} (v=${validatorCount}, m=${minerCount}): ${v}`);
    }
  }
  return { epochs, violations };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { epochs, violations } = fuzzEpochs();
  console.log(`fuzz: ${epochs} seeded epochs, ${violations.length} invariant violations`);
  for (const v of violations.slice(0, 10)) console.log("  " + v);
  process.exit(violations.length ? 1 : 0);
}
