/** Feed text is untrusted: plain text only — no tags, no control or bidi-override characters, collapsed whitespace. */
const BAD = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u202a-\\u202e\\u2066-\\u2069]', 'g');
export const plainText = (s: string, max = 500) =>
  s
    .replace(/<[^>]*>/g, ' ')
    .replace(BAD, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
