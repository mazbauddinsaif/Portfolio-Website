import { decodeEntities } from './text';

/* "Jan 2026 — Present" -> "Jan 2026 · Now", for the mono date line. */
export function whenOf(period) {
  return decodeEntities(period)
    .replace(/\s*(?:—|–|-|to)\s*/i, ' · ')
    .replace(/present|current|ongoing/i, 'Now')
    .trim();
}

export const isNow = (period) => /present|now|current|ongoing/i.test(String(period || ''));

/* First sentence of a CMS rich-text field, as plain text. */
export function lead(html) {
  const plain = decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  const m = plain.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : plain).trim();
}
