// Source-independent data model. Every feed (CJ, eHub, future XML/CSV sources) is normalized into these shapes.
// Prices are integers in haléře (1 Kč = 100 haléřů) to avoid float rounding.
import { z } from 'zod';
import { CATEGORY_KEYS } from '@/lib/catalog/categories';

export const SpecsSchema = z
  .object({
    // CPU
    socket: z.string(),
    cores: z.number().int().positive(),
    threads: z.number().int().positive(),
    tdpW: z.number().positive(),
    igpu: z.boolean(),
    igpuName: z.string(),
    memoryTypes: z.array(z.enum(['DDR4', 'DDR5'])),
    coolerIncluded: z.boolean(),
    cpuGeneration: z.string(),
    cpuSeries: z.string(), // "AMD Ryzen 7" | "Intel Core i5" | "Intel Core Ultra 7" (shop's performance class param)
    // Motherboard
    chipset: z.string(),
    formFactor: z.string(), // ATX | mATX | ITX | E-ATX | …
    memoryType: z.enum(['DDR4', 'DDR5']),
    memorySlots: z.number().int().positive(),
    maxMemoryGb: z.number().positive(),
    m2Slots: z.number().int().nonnegative(),
    sataPorts: z.number().int().nonnegative(),
    cpuGenerations: z.array(z.string()),
    wifi: z.boolean(),
    // RAM
    ramFormat: z.enum(['DIMM', 'SO-DIMM']),
    ramModules: z.number().int().positive(),
    ramModuleGb: z.number().positive(),
    ramTotalGb: z.number().positive(),
    ramSpeedMts: z.number().positive(),
    ramCl: z.number().positive(),
    ramProfiles: z.array(z.string()),
    // GPU
    gpuChip: z.string(),
    gpuVendor: z.string(),
    vramGb: z.number().positive(),
    gpuLengthMm: z.number().positive(),
    gpuSlots: z.number().positive(),
    gpuRecommendedPsuW: z.number().positive(),
    gpuPower: z.string(), // "1x 8pin" | "1x 16pin (3x8pin)" | "none" …
    gpuPcie: z.string(),
    boardPowerW: z.number().positive(),
    // Storage
    storageType: z.enum(['SSD', 'HDD']),
    storageInterface: z.string(), // "NVMe PCIe 4.0" | "SATA" | "M.2 SATA"
    storageFormat: z.string(), // "M.2 2280" | "2.5\"" | "3.5\""
    capacityGb: z.number().positive(),
    readMbs: z.number().positive(),
    // PSU
    psuW: z.number().positive(),
    psuFormat: z.string(), // ATX | SFX | SFX-L | TFX
    psuEfficiency: z.string(),
    psuModular: z.string(),
    psu16pin: z.number().int().nonnegative(),
    psu8pin: z.number().int().nonnegative(),
    psuLengthMm: z.number().positive(),
    // Case
    caseFormFactors: z.array(z.string()),
    caseMaxGpuMm: z.number().positive(),
    caseMaxCoolerMm: z.number().positive(),
    caseMaxPsuMm: z.number().positive(),
    caseRadiatorsMm: z.array(z.number().positive()),
    caseSize: z.string(),
    caseFansIncluded: z.number().int().nonnegative(),
    // Cooler / AIO
    coolerType: z.enum(['air', 'aio']),
    coolerSockets: z.array(z.string()),
    coolerHeightMm: z.number().positive(),
    coolerTdpW: z.number().positive(),
    radiatorMm: z.number().positive(),
    // Fans
    fanMm: z.number().positive(),
    fanCount: z.number().int().positive(),
    // Monitor
    screenInch: z.number().positive(),
    resolution: z.string(),
    refreshHz: z.number().positive(),
    panel: z.string(),
    curved: z.boolean(),
    // Peripherals
    wireless: z.boolean(),
    gaming: z.boolean(), // true only when the shop itself calls it „herní“ in the product name; never inferred
    kbType: z.string(), // Mechanická | Membránová | Magnetická | Hybridní
    kbSize: z.string(), // Standard (100%) | TKL (80%) | Kompaktní (65%) …
    platforms: z.array(z.string()), // headset: PC | PlayStation | Xbox | Nintendo Switch
  })
  .partial();
export type Specs = z.infer<typeof SpecsSchema>;
export type SpecKey = keyof Specs;

export const OfferSchema = z.object({
  shop: z.string().min(1), // merchant id from data/shops.json
  price: z.number().int().positive(), // haléře incl. VAT
  url: z.url(), // official tracking URL returned by the network (never hand-assembled parameters)
  /** Days until dispatch as published by the shop (0 = skladem). null = not published. */
  dispatchDays: z.number().int().nonnegative().nullable(),
  /** Shipping in haléře, null = not published in the source. Never guessed. */
  shipping: z.number().int().nonnegative().nullable(),
  seen: z.string(), // YYYY-MM-DD of the import that last confirmed this offer
  title: z.string(), // shop's own title (for transparency on the detail page)
  /** Local /go/<shop>/ path that rebuilds `url` (src/lib/affiliate/go.ts); absent = link to `url` directly. */
  go: z.string().regex(/^\/go\/[a-z0-9-]+\/\?[ug]=/).optional(),
});
export type Offer = z.infer<typeof OfferSchema>;

export const ProductSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{6,16}$/),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  cat: z.enum(CATEGORY_KEYS),
  name: z.string().min(2),
  brand: z.string().nullable(),
  eans: z.array(z.string()),
  img: z.string().nullable(),
  specs: SpecsSchema,
  /** Where each spec value came from (source id → see data/specs/sources). Default: the primary offer's shop feed. */
  specSrc: z.record(z.string(), z.string()),
  /** Raw display parameters of the primary source, kept for the detail page table. */
  params: z.array(z.tuple([z.string(), z.string()])),
  offers: z.array(OfferSchema),
  firstSeen: z.string(),
  /** Provenance marker: 'fixture' rows are test data and must never be published to production. */
  source: z.enum(['feed', 'fixture']),
});
export type Product = z.infer<typeof ProductSchema>;

/** One point of price history: the day's lowest offer price in haléře. */
export const PricePointSchema = z.tuple([z.string(), z.number().int().positive()]);
export type PricePoint = z.infer<typeof PricePointSchema>;

export interface Merchant {
  id: string;
  name: string;
  domain: string;
  network: 'cj' | 'ehub' | 'affiliateport' | 'dognet' | 'alza';
  /** offers shop whose feed may also supply catalog candidates (items no specs shop lists), see src/lib/catalog/candidates.ts */
  catalog?: boolean;
  /** Shop big enough to publish a catalog product on its own (no second shop needed), e.g. Alza. Defining parameters are still required. */
  solo?: boolean;
  /** the feed description is a one-line technical sentence we read literally to fill spec gaps (src/lib/catalog/textSpecs.ts) */
  textSpecs?: boolean;
  /** Public affiliate banner id (Alza: appears in every link next to idp). */
  bannerId?: string;
  /** Public network id (CJ advertiser id / eHub a_bid / AffiliatePort offer id) — appears in every public affiliate link, not a secret. */
  networkId: string;
  feedKey?: string;
  /** Shipping policy as published on the shop's own page (text only, with source URL); not used for price math unless `shippingFrom` is set. */
  shippingNote?: string;
  shippingSrc?: string;
  marketplace?: boolean;
  feedFormat?: 'heureka' | 'google';
  /** specs = defines catalog products with parameters; offers = only EAN-matched offers to existing products. */
  role?: 'specs' | 'offers' | 'prebuilt';
  /** The shop's feed also lists prebuilt desktop PCs (compared with custom builds, see src/lib/catalog/prebuilt.ts). */
  prebuilt?: boolean;
}

/** Compact row used by the configurator and category listings (/data/c/<cat>.json). */
export interface CatalogRow {
  id: string;
  slug: string;
  n: string; // name
  b: string | null; // brand
  img: string | null;
  p: number | null; // lowest price, haléře
  s: number; // number of shops with an offer
  d: number | null; // best dispatch days
  sp: Specs;
  /** Offers, cheapest first: [shop id, price haléře, dispatch days | null, tracking URL, seen YYYY-MM-DD, shipping in haléře or null]. */
  o: Array<[string, number, number | null, string, string, (number | null)?]>;
}

/** Prebuilt PC in /data/prebuilt.json (build-vs-buy comparison). gpu = canonical chip from gpu-chips.json, null = integrated/unknown. */
export interface PrebuiltRow {
  s: string; // shop id
  n: string;
  p: number; // haléře
  u: string; // affiliate link
  img: string | null;
  cpu: string;
  gpu: string | null;
  ram: number; // GB
  disk: number | null; // GB
  win: boolean | null; // Windows included
  r?: 1; // refurbished (repasovaný): own listing, never in build-vs-buy comparisons
  m?: 1; // mini PC by the shop's own category
}
