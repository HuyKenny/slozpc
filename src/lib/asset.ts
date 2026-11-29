// Cache-busted URL of an image from public/images (hash map from scripts/generation/asset-hashes.ts, run before every build).
import hashes from '@/data/gen/assets.json';

const H = hashes as Record<string, string>;
export const asset = (path: string) => (H[path] ? `${path}?v=${H[path]}` : path);
