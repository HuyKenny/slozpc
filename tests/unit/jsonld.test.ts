import { describe, expect, it } from 'vitest';
import { jsonLd } from '@/lib/security/jsonLd';

describe('jsonLd', () => {
  it('cannot close the script element and stays valid JSON', () => {
    const v = { name: 'RTX </script><script>alert(1)</script> & co' };
    const s = jsonLd(v);
    expect(s).not.toMatch(/<\/script/i);
    expect(s).not.toContain('<');
    expect(JSON.parse(s)).toEqual(v);
  });
});

import { plainText } from '@/lib/security/text';
describe('plainText', () => {
  it('strips tags and control characters', () => {
    expect(plainText('Kingston <b>FURY</b>\u0007 32 GB‮  ')).toBe('Kingston FURY 32 GB');
  });
});
