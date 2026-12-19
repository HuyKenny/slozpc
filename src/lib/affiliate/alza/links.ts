// Alza.cz affiliate link: the shop's own product URL with our public partner parameters (idp = partner id, banner_id = banner).
// Feeds carry the parameters of whoever generated the feed, so they are always removed and replaced by ours.
export const ALZA_HOST = 'www.alza.cz';

export function alzaLink(idp: string, bannerId: string, url: string): string {
  if (!/^\d{1,8}$/.test(idp) || !/^\d{1,8}$/.test(bannerId)) throw new Error('invalid Alza partner ids');
  const x = new URL(url);
  if (x.protocol !== 'https:' || x.hostname !== ALZA_HOST) throw new Error('not an alza.cz product URL');
  x.searchParams.delete('idp');
  x.searchParams.delete('banner_id');
  x.searchParams.set('idp', idp);
  x.searchParams.set('banner_id', bannerId);
  return x.toString();
}

/** True when the link is an alza.cz URL that carries exactly our partner parameters. */
export function isAlzaLink(u: string, idp: string, bannerId: string): boolean {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && x.hostname === ALZA_HOST && x.searchParams.getAll('idp').join() === idp && x.searchParams.getAll('banner_id').join() === bannerId;
  } catch {
    return false;
  }
}
