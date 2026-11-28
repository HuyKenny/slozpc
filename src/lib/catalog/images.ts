// Product photos come from the shops' own CDNs (images from the product feeds). Smarty serves fixed size variants.
const SMARTY = /^(https:\/\/doc\.smarty\.cz\/pic\/[^?#]+)-600-600\.(jpg|jpeg|png|webp)$/i;
export type ImgSize = 100 | 200 | 300 | 600;

export function imgAt(url: string | null | undefined, size: ImgSize): string | null {
  if (!url) return null;
  const m = url.match(SMARTY);
  if (m) return `${m[1]}-${size}-${size}.${m[2]}`;
  return url;
}
