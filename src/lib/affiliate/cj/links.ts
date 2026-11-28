// Affiliate links: only the clickUrl that CJ returns for our PID is used. No hand-built tracking parameters.
import { isCjClickUrl } from './validation';
import type { CjProduct } from './types';

export function trackingUrl(p: CjProduct): string | null {
  const u = p.linkCode?.clickUrl;
  return isCjClickUrl(u) ? u : null;
}
