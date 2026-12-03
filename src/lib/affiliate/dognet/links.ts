// Dognet deeplink: the documented go.dognet.com redirect with our public channel id (chid) and the shop URL, URL-encoded.
// The chid is public (it is in every Dognet link); only the shop's own product URL is appended.
export const DOGNET_HOST = 'go.dognet.com';

export function dognetLink(chid: string, url: string): string {
  if (!/^[A-Za-z0-9]{8}$/.test(chid)) throw new Error('invalid Dognet chid');
  return `https://${DOGNET_HOST}/?chid=${chid}&url=${encodeURIComponent(url)}`;
}
