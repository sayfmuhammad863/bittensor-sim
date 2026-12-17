# Subnet Incentive Simulator (Bittensor Global Hackathon, Track 2 draft)

Offline model of subnet incentive mechanics for stress-testing anti-gaming
designs. This is a simplified simulation (stake-weighted median consensus
clip, clipped miner scores, validator agreement score, weight-copying
detection via cosine similarity, sybil-split gain measurement) — it is NOT
Bittensor protocol code and does not connect to any chain, wallet, or TAO.

Run: `npm test` (14 tests: emission conservation + ranking, outlier-resistant
consensus, collusion clip, copier flagging, sybil gain ≈ 0).

Status 2026-12-17: scaffold + tests passing locally. Not registered/submitted
to the hackathon yet; submission requires a public repo + demo video + pitch
(deadline 19 Jan 2027 23:59 UTC+8). No reward received.

Demo: `npm run demo` prints honest / collusion (40% stake) / copier
scenarios. Finding 2026-12-17: at exactly 50% colluding stake the
stake-weighted median clip breaks (consensus collapses to colluders'
weights, miner pushed to 100% of pool) — the clip only protects while
honest stake is strictly >50%. Documented as a threshold property of
the model, not hidden.

Sweep 2026-12-17 (`npm run sweep`): colluding stake 0→45% only lifts the
target miner gradually (20 → 31.25 of pool 100); at exactly 50% it cliffs
to 100. The protection is a hard threshold, not a gradual decay.

Fuzz 2026-12-17 (`npm run fuzz`): 500 seeded random epochs (1-15 validators,
2-12 miners) with zero invariant violations — emissions always sum to the
pool, consensus/scores stay in [0,1]. Deterministic seed for reproducibility.
