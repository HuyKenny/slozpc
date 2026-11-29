import { describe, expect, it } from 'vitest';
import { implausible } from '@/lib/catalog/plausible';

describe('category plausibility (accessories filed next to real parts)', () => {
  it('drops the accessories found in the 29. 11. 2026 audit', () => {
    expect(implausible('case', {}, 'Akasa USB 3.1 gen 1 typ C a 2xTyp A 2.0 záslepka')).toBeTruthy();
    expect(implausible('case', {}, 'COUGAR Rotating Platform černý')).toBeTruthy();
    expect(implausible('case', {}, 'Lian Li 8.8" Universal Screen černý')).toBeTruthy();
    expect(implausible('gpu', {}, 'DEEPCOOL DP-GH01-ARGB')).toBeTruthy();
    expect(implausible('psu', { psuW: 550 }, 'Eaton 3P Ellipse UPS IEC 550 VA (3P550I)')).toBeTruthy();
    expect(implausible('psu', {}, 'ASRock kabel 12VHPWR černá')).toBeTruthy();
    expect(implausible('fan', { fanMm: 140 }, 'Akasa 140mm Aluminium fan filter')).toBeTruthy();
    expect(implausible('fan', {}, 'Akasa braket pro montáž 12cm fan do PCI slotu')).toBeTruthy();
    expect(implausible('motherboard', {}, 'ASUS modul TPM-SPI')).toBeTruthy();
    expect(implausible('ram', {}, 'HP Quick Release 2')).toBeTruthy();
    expect(implausible('monitor', {}, 'DEEPCOOL AK400 chladič')).toBeTruthy();
  });
  it('keeps real parts', () => {
    expect(implausible('case', { caseFormFactors: ['ATX'] }, 'Jonsbo D31 MESH Screen bílá')).toBeNull();
    expect(implausible('gpu', { gpuChip: 'GeForce RTX 5070' }, 'ASUS PRIME RTX 5070 12GB')).toBeNull();
    expect(implausible('gpu', {}, 'HP NVIDIA RTX 5000 Ada 32GB GDDR6')).toBeNull();
    expect(implausible('psu', { psuW: 750 }, 'Seasonic Focus GX-750')).toBeNull();
    expect(implausible('fan', {}, 'Arctic F9 Pro Low Speed 92 mm ventilátor')).toBeNull();
    expect(implausible('ram', { memoryType: 'DDR5' }, 'Kingston FURY Beast 32GB')).toBeNull();
    expect(implausible('monitor', { screenInch: 27 }, 'Dell S2721DS')).toBeNull();
    expect(implausible('keyboard', {}, 'cokoliv')).toBeNull();
  });
});
