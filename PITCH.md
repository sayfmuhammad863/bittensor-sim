# Pitch draft — Subnet Incentive Simulator (Bittensor Track 2)

Status: repo public at gitlab.com/jenny-arv/bittensor-sim, demo video
ready (video/bittensor-sim-demo.mp4, 120s). Not yet registered/submitted.
Deadline: 19 Jan 2027 23:59 UTC+8. No reward received.

## One-liner
An offline stress-test simulator for Bittensor subnet incentive design:
change validator weights, stake, and attack strategies, then see exactly
who gets paid — and where the anti-gaming clip stops working.

## Problem
Subnet owners tune incentive mechanisms blind. Collusion, weight copying,
and sybil splits are usually discussed qualitatively; a designer cannot
quickly answer "at what colluding stake share does my consensus clip
actually break?"

## What it does
- Stake-weighted median consensus clip over validator weight vectors.
- Clipped miner scores normalized into a fixed emission pool (pool = 100).
- Validator agreement score against the clipped consensus.
- Weight-copying detection via cosine similarity between validators.
- Sybil-split gain measurement for a miner identity split into many.

## Verified findings (14 tests passing, `npm test`; `npm run demo`, `npm run sweep`, `npm run fuzz`)
- Honest scenario: emissions conserve the pool (49.47 / 29.47 / 21.05),
  no copier pairs, sybil gain = 0.
- Collusion at 40% stake pushing one miner to 100%: clip holds, target
  miner capped at 29.41/100, colluder agreement scores drop to 0.
- Collusion at exactly 50% stake: clip breaks — consensus collapses to
  the colluders' weights and the target miner takes 100% of the pool.
  The clip only protects while honest stake is strictly > 50%. This
  threshold property is documented, not hidden.
- Exact weight copying is flagged as a copier pair; honest validators
  are not flagged.

## Honest limits
Simplified offline model, not Bittensor protocol code. No chain, wallet,
or TAO connection. Median-clip behavior is modeled, not measured against
a live subnet; real Yuma Consensus details may differ.

## Next steps before submission
1. ~~Publish repo publicly~~ done: gitlab.com/jenny-arv/bittensor-sim
2. ~~Demo video~~ done: video/bittensor-sim-demo.mp4 (120s, sweep chart incl.)
3. Register + submit on HackQuest Bittensor Track 2 before deadline.
