/**
 * Regenerates public/favicon.ico from public/favicon-v2.svg.
 *
 *   node scripts/generate-favicon.js
 *
 * Run this whenever the SVG mark changes. The output is a multi-resolution ICO
 * holding 16x16, 32x32 and 48x48 images.
 *
 * Payloads are BMP/DIB, not PNG. PNG-in-ICO is smaller and every modern
 * browser reads it, but the only reason this file exists is to serve clients
 * that ignore the SVG favicon — and the oldest of those (IE on XP, pre-Vista
 * shells) cannot decode PNG-compressed ICO entries. BMP is understood
 * everywhere, so the fallback actually falls back.
 *
 * sharp is the single dependency: it rasterizes the SVG. The ICO container is
 * assembled here rather than via a packer, because every ICO library on npm
 * drags in a large, long-unmaintained image stack for what is 22 bytes of
 * header per image.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SIZES = [16, 32, 48];
const ROOT = path.join(__dirname, '..');
const SOURCE = path.join(ROOT, 'public', 'favicon-v2.svg');
const TARGET = path.join(ROOT, 'public', 'favicon.ico');

/** The SVG's viewBox is 64 units; 72 DPI renders it 1:1. */
const VIEWBOX = 64;
/** Rasterize once at a common multiple of every target, then scale down. */
const MASTER = 192;

/**
 * Wraps raw RGBA pixels as the DIB an ICO entry expects: a BITMAPINFOHEADER
 * whose height is doubled to cover the (unused) AND mask, then bottom-up BGRA
 * rows, then a zeroed mask. Transparency rides on the alpha channel, so the
 * mask stays empty.
 */
function toDib(rgba, size) {
  const header = Buffer.alloc(40);
  const xor = Buffer.alloc(size * size * 4);
  // 1 bit per pixel, each row padded to a 4-byte boundary.
  const maskStride = Math.ceil(size / 8 / 4) * 4;
  const mask = Buffer.alloc(maskStride * size);

  for (let y = 0; y < size; y++) {
    // BMP rows run bottom-to-top.
    const src = (size - 1 - y) * size * 4;
    for (let x = 0; x < size; x++) {
      const i = src + x * 4;
      const o = (y * size + x) * 4;
      xor[o] = rgba[i + 2]; // B
      xor[o + 1] = rgba[i + 1]; // G
      xor[o + 2] = rgba[i]; // R
      xor[o + 3] = rgba[i + 3]; // A
    }
  }

  header.writeUInt32LE(40, 0); // biSize
  header.writeInt32LE(size, 4); // biWidth
  header.writeInt32LE(size * 2, 8); // biHeight, doubled for the mask
  header.writeUInt16LE(1, 12); // biPlanes
  header.writeUInt16LE(32, 14); // biBitCount
  header.writeUInt32LE(0, 16); // biCompression = BI_RGB
  header.writeUInt32LE(xor.length + mask.length, 20); // biSizeImage

  return Buffer.concat([header, xor, mask]);
}

async function main() {
  const svg = fs.readFileSync(SOURCE);
  const master = await sharp(svg, { density: (72 * MASTER) / VIEWBOX })
    .resize(MASTER, MASTER)
    .png()
    .toBuffer();

  const images = [];
  for (const size of SIZES) {
    const { data } = await sharp(master)
      .resize(size, size, { kernel: 'lanczos3' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    images.push({ size, dib: toDib(data, size) });
  }

  const dir = Buffer.alloc(6);
  dir.writeUInt16LE(0, 0); // reserved
  dir.writeUInt16LE(1, 2); // type 1 = icon
  dir.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, dib }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size, 0); // bWidth
    e.writeUInt8(size, 1); // bHeight
    e.writeUInt8(0, 2); // bColorCount, 0 for true colour
    e.writeUInt8(0, 3); // bReserved
    e.writeUInt16LE(1, 4); // wPlanes
    e.writeUInt16LE(32, 6); // wBitCount
    e.writeUInt32LE(dib.length, 8); // dwBytesInRes
    e.writeUInt32LE(offset, 12); // dwImageOffset
    offset += dib.length;
    return e;
  });

  const ico = Buffer.concat([dir, ...entries, ...images.map((i) => i.dib)]);
  fs.writeFileSync(TARGET, ico);

  console.log(`wrote ${path.relative(ROOT, TARGET)} (${ico.length} bytes)`);
  for (const { size, dib } of images) {
    console.log(`  ${size}x${size}  ${dib.length} bytes`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
