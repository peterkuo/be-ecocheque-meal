// Bespoke voucher card + leaf-coin geometric icon for BE Meal & Eco Cheques.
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

function inRoundedRect(x, y, left, top, right, bottom, r) {
  if (x < left || x > right || y < top || y > bottom) return false;
  const cx = x < left + r ? left + r : x > right - r ? right - r : x;
  const cy = y < top + r ? top + r : y > bottom - r ? bottom - r : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      const outerCard = inRoundedRect(u, v, 0.16, 0.27, 0.84, 0.73, 0.08);
      const innerCard = inRoundedRect(u, v, 0.21, 0.32, 0.79, 0.68, 0.05);
      const cardBorder = outerCard && !innerCard;
      const bar1 = u >= 0.28 && u <= 0.54 && v >= 0.42 && v <= 0.47;
      const bar2 = u >= 0.28 && u <= 0.46 && v >= 0.53 && v <= 0.58;
      const coinDist = (u - 0.67) ** 2 + (v - 0.50) ** 2;
      const coin = coinDist <= 0.095 ** 2;
      const coinHole = coinDist <= 0.048 ** 2;

      let rgb = 0x2c5545;
      if (cardBorder || bar1 || bar2) rgb = 0xf5f3ec;
      else if (coin && !coinHole) rgb = 0xe4c992;
      data.writeUIntBE(rgb, y * (n * 3 + 1) + 1 + x * 3, 3);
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
