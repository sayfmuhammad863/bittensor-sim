// Subnet incentive simulator (offline model, NOT Bittensor protocol code).
// Models a simplified Yuma-style flow: validators set weights over miners,
// consensus = stake-weighted median clip, emissions split by consensus score,
// with an anti-gaming penalty for weight-copying validators.

export function normalize(vec) {
  const s = vec.reduce((a, b) => a + b, 0);
  if (s <= 0) return vec.map(() => 0);
  return vec.map((v) => v / s);
}

// Stake-weighted median of validator weights for one miner (consensus clip).
export function weightedMedian(values, stakes) {
  const pairs = values.map((v, i) => [v, stakes[i]]).sort((a, b) => a[0] - b[0]);
  const total = stakes.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (const [v, s] of pairs) {
    acc += s;
    if (acc >= total / 2) return v;
  }
  return pairs.length ? pairs[pairs.length - 1][0] : 0;
}

// validators: [{stake, weights:[per miner]}] -> {minerEmissions, validatorScores}
export function runEpoch(validators, minerCount, emissionPool = 1) {
  const stakes = validators.map((v) => v.stake);
  const consensus = [];
  for (let m = 0; m < minerCount; m++) {
    consensus.push(weightedMedian(validators.map((v) => normalize(v.weights)[m] ?? 0), stakes));
  }
  // Miner score: stake-weighted sum of clipped weights.
  const minerScores = new Array(minerCount).fill(0);
  validators.forEach((v, i) => {
    const w = normalize(v.weights);
    for (let m = 0; m < minerCount; m++) {
      minerScores[m] += stakes[i] * Math.min(w[m] ?? 0, consensus[m]);
    }
  });
  const minerEmissions = normalize(minerScores).map((x) => x * emissionPool);
  // Validator score: agreement with consensus (1 - L1 distance), stake-weighted.
  const validatorScores = validators.map((v) => {
    const w = normalize(v.weights);
    let dist = 0;
    for (let m = 0; m < minerCount; m++) dist += Math.abs((w[m] ?? 0) - consensus[m]);
    return Math.max(0, 1 - dist);
  });
  return { consensus, minerScores, minerEmissions, validatorScores };
}

// Detect weight-copying: cosine similarity between validator weight vectors.
export function cosine(a, b) {
  const dot = a.reduce((s, v, i) => s + v * (b[i] ?? 0), 0);
  const na = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  return na === 0 || nb === 0 ? 0 : dot / (na * nb);
}

export function flagCopiers(validators, threshold = 0.999) {
  const flags = [];
  for (let i = 0; i < validators.length; i++)
    for (let j = i + 1; j < validators.length; j++)
      if (cosine(validators[i].weights, validators[j].weights) >= threshold)
        flags.push([i, j]);
  return flags;
}

// Sybil stress: splitting one miner identity into k copies must not multiply
// total emissions when validators score per-identity quality honestly.
export function sybilGain(validators, minerIndex, copies) {
  const base = runEpoch(validators, validators[0].weights.length);
  const split = validators.map((v) => {
    const w = [...v.weights];
    const share = w[minerIndex] / copies;
    w.splice(minerIndex, 1, ...new Array(copies).fill(share));
    return { stake: v.stake, weights: w };
  });
  const after = runEpoch(split, split[0].weights.length);
  const sybilTotal = after.minerEmissions.slice(minerIndex, minerIndex + copies).reduce((a, b) => a + b, 0);
  return sybilTotal - base.minerEmissions[minerIndex];
}
