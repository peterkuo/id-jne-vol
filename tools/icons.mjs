// Custom minimalist isometric parcel cube icon for id-jne-vol (#f5f3ec ink on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.04;
  const cx = n * 0.50;
  const cy = n * 0.50;
  const rx = n * 0.30;
  const ry = n * 0.16;
  const h = n * 0.28;

  // Isometric cube vertices
  const top = [cx, cy - ry - h * 0.5];
  const leftTop = [cx - rx, cy - h * 0.5];
  const rightTop = [cx + rx, cy - h * 0.5];
  const midTop = [cx, cy + ry - h * 0.5];
  const leftBot = [cx - rx, cy + h * 0.5];
  const rightBot = [cx + rx, cy + h * 0.5];
  const midBot = [cx, cy + ry + h * 0.5];

  const edges = [
    [top, leftTop], [top, rightTop],
    [leftTop, midTop], [rightTop, midTop],
    [leftTop, leftBot], [rightTop, rightBot], [midTop, midBot],
    [leftBot, midBot], [rightBot, midBot]
  ];

  // Tape / dimension line across top face
  const tapeA = [(top[0] + leftTop[0]) / 2, (top[1] + leftTop[1]) / 2];
  const tapeB = [(rightTop[0] + midTop[0]) / 2, (rightTop[1] + midTop[1]) / 2];

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let minD = Infinity;
      for (const [a, b] of edges) {
        const d = distToSegment(u, v, a[0], a[1], b[0], b[1]);
        if (d < minD) minD = d;
      }
      const dTape = distToSegment(u, v, tapeA[0], tapeA[1], tapeB[0], tapeB[1]);
      const isLine = minD < stroke;
      const isTape = !isLine && dTape < stroke * 0.78;
      const color = isLine ? 0xf5f3ec : isTape ? 0xd9a441 : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
