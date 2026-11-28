import { describe, expect, it } from 'vitest';
import { alternativesFor, specDiff } from '@/lib/recommendation/alternatives';
import type { Cand } from '@/lib/recommendation';
import type { Build } from '@/lib/compatibility';

const cpu = (id: string, p: number, cores: number, socket = 'AM5'): Cand => ({ id, cat: 'cpu', n: `CPU ${id}`, b: 'AMD', p, sp: { socket, cores, memoryTypes: ['DDR5'], igpu: true, coolerIncluded: true, tdpW: 65, cpuGeneration: 'AMD Ryzen 7000' } });
const board: Cand = { id: 'mb00000001', cat: 'motherboard', n: 'Board', b: null, p: 300000, sp: { socket: 'AM5', memoryType: 'DDR5', cpuGenerations: ['Ryzen - řada 7000'] } };
const part = (c: Cand) => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });

describe('specDiff', () => {
  it('describes CPU differences in plain Czech', () => {
    expect(specDiff('cpu', { cores: 6 }, { cores: 8 })).toContain('+2 jádra (8 místo 6)');
    expect(specDiff('cpu', { igpu: true }, { igpu: false })).toContain('nemá integrovanou grafiku');
  });
  it('GPU memory and chip', () => {
    const d = specDiff('gpu', { gpuChip: 'GeForce RTX 5060', vramGb: 8 }, { gpuChip: 'GeForce RTX 5060 Ti', vramGb: 16 });
    expect(d).toEqual(expect.arrayContaining(['čip GeForce RTX 5060 Ti místo GeForce RTX 5060', '16 GB místo 8 GB grafické paměti']));
  });
  it('nothing to say when specs are equal', () => expect(specDiff('ram', { ramTotalGb: 32 }, { ramTotalGb: 32 })).toEqual([]));
});

describe('alternativesFor', () => {
  const current = cpu('cpu0000006', 500000, 6);
  const pool = [current, cpu('cpu0000004', 350000, 4), cpu('cpu0000008', 700000, 8), cpu('cpu0000016', 2000000, 16), cpu('cpuintel01', 300000, 6, 'LGA1700'), board];
  const build: Build = { cpu: [part(current)], motherboard: [part(board)] };
  it('finds the nearest cheaper and pricier compatible models', () => {
    const r = alternativesFor(build, 'cpu', current, pool);
    expect(r.cheaper?.cand.id).toBe('cpu0000004');
    expect(r.cheaper?.delta).toBe(-150000);
    expect(r.better?.cand.id).toBe('cpu0000008');
    expect(r.better?.diffs[0]).toContain('+2 jádra');
  });
  it('never offers an incompatible part (other socket)', () => {
    const r = alternativesFor(build, 'cpu', current, pool);
    expect([r.cheaper?.cand.id, r.better?.cand.id]).not.toContain('cpuintel01');
  });
  it('caps the step up (+60 % by default)', () => {
    const r = alternativesFor(build, 'cpu', cpu('cpu0000008', 700000, 8), pool);
    expect(r.better).toBeNull();
  });
});
