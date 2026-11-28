import { describe, expect, it } from 'vitest';
import { decodeBuild, encodeBuild } from '@/lib/validation/share';

describe('share link', () => {
  it('round-trips', () => {
    const items = [
      { slot: 'cpu' as const, id: 'abc123def0', qty: 1 },
      { slot: 'ram' as const, id: 'ff00ee11dd', qty: 2 },
    ];
    expect(decodeBuild(encodeBuild(items))).toEqual(items);
  });
  it('drops invalid slots, ids and quantities', () => {
    expect(decodeBuild('cpu.abc123def0~hack.abc123def0~gpu.<script>~ram.ff00ee11dd.99')).toEqual([
      { slot: 'cpu', id: 'abc123def0', qty: 1 },
    ]);
  });
  it('keeps one item in single slots and caps multi-slot quantity', () => {
    const d = decodeBuild('cpu.aaaaaa1111~cpu.bbbbbb2222~ssd.cccccc3333.9');
    expect(d.filter((x) => x.slot === 'cpu')).toHaveLength(1);
    expect(d.find((x) => x.slot === 'ssd')?.qty).toBe(4);
  });
  it('rejects oversized input', () => expect(decodeBuild('cpu.abc123def0~'.repeat(200))).toEqual([]));
});
