import { describe, expect, it } from 'vitest';
import { FPS, band, fpsFor, validateFps } from '@/lib/games/fps';
import { CHIPS } from '@/lib/catalog/gpuChip';

describe('measured FPS data', () => {
  it('dataset is valid (sourced tests, known chips, values in range)', () => expect(validateFps(FPS, [...new Set(CHIPS.map((c) => c.chip))])).toEqual([]));
  it('matches only the same chip AND memory size', () => {
    expect(fpsFor('GeForce RTX 5070', 12)?.gpu.chip).toBe('GeForce RTX 5070');
    expect(fpsFor('Radeon RX 9060 XT', 16)?.gpu.vramGb).toBe(16);
    expect(fpsFor('GeForce RTX 5070', 16)).toBeNull();
    expect(fpsFor('GeForce RTX 5060', 16)).toBeNull();
    expect(fpsFor('GeForce RTX 5060 Ti', 8)?.test.id).toBe('cb-rx9060xt');
    expect(fpsFor(undefined, 8)).toBeNull();
  });
  it('reports only resolutions that were measured', () => {
    const r = fpsFor('GeForce RTX 5060', 8)!;
    expect(r.resolutions).toEqual([0]);
    expect(r.test.url).toMatch(/^https:\/\//);
  });
  it('rejects values without a test', () => {
    const bad = { ...FPS, gpus: [{ chip: 'GeForce RTX 5070', vramGb: 12, label: 'x', test: 'nope', fps: { 'cyberpunk-2077': [2000, null, null] as [number, null, null] } }] };
    expect(validateFps(bad, ['GeForce RTX 5070']).length).toBeGreaterThanOrEqual(2);
  });
  it('fixed reading bands', () => expect([band(25), band(45), band(90), band(144)]).toEqual(['low', 'ok', 'smooth', 'fast']));
});
