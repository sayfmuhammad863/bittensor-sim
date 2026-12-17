// Named stress scenarios for demo/pitch. Pure functions + CLI table.
import { runEpoch, flagCopiers, sybilGain } from './sim.mjs';

export const SCENARIOS = {
  honest: {
    label: 'Honest validators, varied weights',
    validators: [
      { stake: 50, weights: [0.5, 0.3, 0.2] },
      { stake: 30, weights: [0.4, 0.4, 0.2] },
      { stake: 20, weights: [0.6, 0.2, 0.2] },
    ],
  },
  collusion: {
    label: 'Two colluders (40% stake) push miner 2 to 100%',
    validators: [
      { stake: 60, weights: [0.5, 0.3, 0.2] },
      { stake: 20, weights: [0, 0, 1] },
      { stake: 20, weights: [0, 0, 1] },
    ],
  },
  copier: {
    label: 'Validator 2 copies validator 0 exactly',
    validators: [
      { stake: 50, weights: [0.5, 0.3, 0.2] },
      { stake: 30, weights: [0.1, 0.7, 0.2] },
      { stake: 20, weights: [0.5, 0.3, 0.2] },
    ],
  },
};

export function runScenario(name) {
  const s = SCENARIOS[name];
  if (!s) throw new Error(`unknown scenario: ${name}`);
  const r = runEpoch(s.validators, 3, 100);
  return {
    name, label: s.label,
    minerEmissions: r.minerEmissions.map((x) => +x.toFixed(2)),
    validatorScores: r.validatorScores.map((x) => +x.toFixed(3)),
    copierPairs: flagCopiers(s.validators),
    sybilGainMiner0x4: +sybilGain(s.validators, 0, 4).toFixed(6),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const name of Object.keys(SCENARIOS)) {
    const r = runScenario(name);
    console.log(`\n== ${r.name}: ${r.label}`);
    console.log('miner emissions (pool=100):', r.minerEmissions.join(' / '));
    console.log('validator agreement scores:', r.validatorScores.join(' / '));
    console.log('copier pairs flagged:', JSON.stringify(r.copierPairs));
    console.log('sybil gain (miner0 split x4):', r.sybilGainMiner0x4);
  }
}
