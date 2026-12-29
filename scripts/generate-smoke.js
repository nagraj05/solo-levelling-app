/** Draws the smoke puffs used by src/components/arise-page.tsx into assets/images. Run: node scripts/generate-smoke.js */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SIZE = 256;

/** Smooth noise between 0 and 1. The seed gives each puff its own shape, and the same one on every run. */
function noise(seed) {
  const at = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const [ix, iy] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [ease(x - ix), ease(y - iy)];
    const top = at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx;
    const bottom = at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx;
    return top * (1 - fy) + bottom * fy;
  };
}

/** Several sizes of noise on top of each other, for large folds with small detail. */
function layered(seed) {
  const sample = noise(seed);
  return (x, y) => {
    let sum = 0;
    for (let octave = 0, gain = 0.5, scale = 1; octave < 5; octave++, gain /= 2, scale *= 2) {
      sum += gain * sample(x * scale + octave * 17, y * scale + octave * 31);
    }
    return sum;
  };
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(zlib.crc32(body), body.length + 4);
  return out;
}

function puff(name, seed, thin, thick) {
  const fold = layered(seed);
  const bend = layered(seed + 9);
  const rows = Buffer.alloc((SIZE * 4 + 1) * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [u, v] = [(x / SIZE) * 2 - 1, (y / SIZE) * 2 - 1];
      const curl = bend(u * 1.6 + 5, v * 1.6 + 5) * 2.2;
      const density = fold(u * 1.9 + curl + 8, v * 1.9 - curl + 8);
      const edge = Math.max(0, 1 - Math.hypot(u, v) * (0.92 + density * 0.35));
      const alpha = Math.min(1, edge ** 1.3 * Math.max(0, density - 0.2) * 3.4);
      const at = y * (SIZE * 4 + 1) + 1 + x * 4;
      thin.forEach((value, i) => (rows[at + i] = Math.round(value + (thick[i] - value) * Math.min(1, alpha * density * 1.7))));
      rows[at + 3] = Math.round(alpha * 255);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(SIZE, 0);
  header.writeUInt32BE(SIZE, 4);
  header.set([8, 6, 0, 0, 0], 8);
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(path.join(__dirname, '..', 'assets', 'images', `${name}.png`), png);
}

puff('smoke-purple', 3, [74, 44, 190], [190, 164, 255]);
puff('smoke-black', 11, [5, 4, 14], [22, 14, 46]);
