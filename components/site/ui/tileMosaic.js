/* Turns a cut-out photo into mosaic tiles. Flat areas (the suit) keep large tiles, so
   the project screenshots on them can be seen; detailed areas (face, hands, outline)
   split into small ones, so the likeness holds. Positions are fractions of the photo
   box, which lets a resize reuse the same tiles. */

const BLOCK = 4; // largest tile, in fine cells
const SPLIT_CONTRAST = 0.05;
export const FLOATS_PER_TILE = 12;

const lum = (r, g, b) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

/* Seeded so the same visitor sees the same arrangement on every rebuild. */
function mulberry(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readCells(image, cols, rows) {
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, cols, rows);
  return ctx.getImageData(0, 0, cols, rows).data;
}

/* Tile layout: x, y, size, r, g, b, four random numbers, texture strength, loose. */
export function buildTiles(image, boxWidth, fineCell) {
  const cols = BLOCK * Math.max(12, Math.round(boxWidth / (fineCell * BLOCK)));
  const rows = BLOCK * Math.round((cols * image.naturalHeight) / image.naturalWidth / BLOCK);
  const px = readCells(image, cols, rows);
  const rand = mulberry(7);
  const out = [];

  const push = (x, y, size, rgb, strength, loose = 0) =>
    out.push(x / cols, y / rows, size / cols, ...rgb, rand(), rand(), rand(), rand(), strength, loose);

  const stats = (cx, cy, n) => {
    let r = 0, g = 0, b = 0, a = 0, lo = 1, hi = 0, seen = 0;
    for (let y = cy; y < cy + n; y++) {
      for (let x = cx; x < cx + n; x++) {
        const i = (y * cols + x) * 4;
        const alpha = px[i + 3] / 255;
        a += alpha;
        if (alpha < 0.5) continue;
        const l = lum(px[i], px[i + 1], px[i + 2]);
        lo = Math.min(lo, l);
        hi = Math.max(hi, l);
        r += px[i];
        g += px[i + 1];
        b += px[i + 2];
        seen++;
      }
    }
    const k = seen ? 1 / (seen * 255) : 0;
    return { rgb: [r * k, g * k, b * k], cover: a / (n * n), contrast: hi - lo };
  };

  const visit = (cx, cy, n, edge = false) => {
    const s = stats(cx, cy, n);
    if (s.cover < 0.02) return;
    if (n > 1 && (s.cover < 0.98 || s.contrast > SPLIT_CONTRAST)) {
      const h = n / 2;
      const onEdge = s.cover < 0.98;
      visit(cx, cy, h, onEdge);
      visit(cx + h, cy, h, onEdge);
      visit(cx, cy + h, h, onEdge);
      visit(cx + h, cy + h, h, onEdge);
      return;
    }
    if (s.cover < 0.5) return;
    // The photo ends in a straight line at the elbows, so the last rows shrink away instead.
    const depth = (cy + n / 2) / rows;
    const thin = Math.max(0, (depth - 0.87) / 0.13) ** 1.3;
    // Screenshots show on the dark suit; on skin they would only look like blotches.
    const onDark = 1 - Math.min(1, lum(...s.rgb.map((v) => v * 255)) / 0.3);
    push(cx + n / 2, cy + n / 2, n * (1 - thin * (0.75 + rand() * 0.25)), s.rgb, (n / BLOCK) * onDark);
    // A few tiles never settle and drift around the outline.
    if (edge && rand() < 0.09) push(cx + n / 2, cy + n / 2, 1.6 + rand() * 1.8, s.rgb, 1, 1);
  };

  for (let y = 0; y < rows; y += BLOCK) for (let x = 0; x < cols; x += BLOCK) visit(x, y, BLOCK);
  return new Float32Array(out);
}
