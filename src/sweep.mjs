// Collusion-stake sweep: how much colluding stake before the median clip breaks?
// Honest validator (stake 100-p, weights [.5,.3,.2]) vs one colluder
// (stake p, all weight on miner 2). Pool = 100.
import { runEpoch } from './sim.mjs';

export function collusionSweep(step = 5, max = 60) {
  const rows = [];
  for (let p = 0; p <= max; p += step) {
    const validators = [
      { stake: 100 - p, weights: [0.5, 0.3, 0.2] },
      { stake: p, weights: [0, 0, 1] },
    ].filter((v) => v.stake > 0);
    const r = runEpoch(validators, 3, 100);
    rows.push({
      colludingStakePct: p,
      minerEmissions: r.minerEmissions.map((x) => +x.toFixed(2)),
      targetMiner2: +r.minerEmissions[2].toFixed(2),
    });
  }
  return rows;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('colluding stake % | miner0 / miner1 / miner2 (target) emissions, pool=100');
  for (const r of collusionSweep())
    console.log(`${String(r.colludingStakePct).padStart(3)}%              | ${r.minerEmissions.join(' / ')}`);
}
