// CI guard for data/games/fps.json: every value belongs to a sourced test, chips exist in gpu-chips.json, values in range.
import { FPS, validateFps } from '../src/lib/games/fps';
import { CHIPS } from '../src/lib/catalog/gpuChip';

const err = validateFps(FPS, [...new Set(CHIPS.map((c) => c.chip))]);
if (err.length) {
  console.error(`fps.json: ${err.length} problem(s)\n${err.join('\n')}`);
  process.exit(1);
}
console.log(`fps.json OK: ${FPS.gpus.length} cards, ${FPS.games.length} games, ${FPS.tests.length} tests`);
