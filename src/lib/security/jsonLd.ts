/** JSON for an inline <script type="application/ld+json">: product names come from shop feeds, so "<", ">" and "&" (and the
 * JS line separators U+2028/U+2029) are written as unicode escapes, still valid JSON: a title containing "</script>" cannot
 * close the element. */
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const hex = (c: string) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0');
export const jsonLd = (v: unknown) =>
  JSON.stringify(v)
    .split('')
    .map((c) => (c === '<' || c === '>' || c === '&' || c === LS || c === PS ? hex(c) : c))
    .join('');
