// AffiliatePort tracking link: offer id + our public partner id + the product URL as deep_link.
// Same format as the links AffiliatePort generates in its panel (used by vterinka.cz since 2026-11).
export const AP_PARTNER = '5453';
export const AP_TRACKING_HOST = 'tracking.affiliateport.eu';

export function apLink(offerId: string, url: string): string {
  if (!/^\d{1,6}$/.test(offerId)) throw new Error('invalid AffiliatePort offer id');
  return `https://${AP_TRACKING_HOST}/click?o=${offerId}&a=${AP_PARTNER}&deep_link=${encodeURIComponent(url)}`;
}
