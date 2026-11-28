// eHub deeplink: the documented click script with our public affiliate id (a_aid) and the campaign's banner id (a_bid).
// Both ids are public (they appear in every eHub link); only the shop's own URL is appended, URL-encoded.
export const EHUB_AID = '052443b7';

export function ehubLink(aBid: string, url: string): string {
  if (!/^[0-9a-f]{8}$/.test(aBid)) throw new Error('invalid eHub a_bid');
  return `https://ehub.cz/system/scripts/click.php?a_aid=${EHUB_AID}&a_bid=${aBid}&desturl=${encodeURIComponent(url)}`;
}
