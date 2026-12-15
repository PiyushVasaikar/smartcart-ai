// Script to generate valid PNG icon files for SmartCart AI without external dependencies
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPng(width, height, colorFn) {
  // RGBA buffer with 1 filter byte per scanline
  const rowSize = 1 + width * 4;
  const buffer = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    buffer[rowOffset] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = colorFn(x, y, width, height);
      buffer[pxOffset] = r;
      buffer[pxOffset + 1] = g;
      buffer[pxOffset + 2] = b;
      buffer[pxOffset + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(buffer);

  // PNG Signature
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA color type
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdr = makeChunk('IHDR', ihdrData);

  // IDAT chunk
  const idat = makeChunk('IDAT', compressed);

  // IEND chunk
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

function makeChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);

  const crc = crc32(body);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc >>> 0, 0);

  return Buffer.concat([length, body, crcBuf]);
}

// CRC32 implementation
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) c = 0xedb88320 ^ (c >>> 1);
    else c = c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

// Generate icon with SmartCart indigo/violet gradient background and cart/sparkle motif
function getPixel(x, y, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const r = w / 2 - 1;
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Rounded squircle / circular badge
  if (dist > r) {
    return [0, 0, 0, 0]; // Transparent outside badge
  }

  // Gradient: Indigo (99, 102, 241) to Violet (139, 92, 246)
  const gradT = (x + y) / (w + h);
  let red = Math.round(79 + 60 * gradT);
  let green = Math.round(70 + 30 * gradT);
  let blue = Math.round(229 + 26 * gradT);

  // Draw an inner glowing cart badge or emerald accent dot
  const cornerDist = Math.sqrt((x - w * 0.75) ** 2 + (y - h * 0.25) ** 2);
  if (cornerDist < w * 0.15) {
    // Emerald spark dot: #10b981
    return [16, 185, 129, 255];
  }

  // Center "S" / cart symbol simplified shape
  const relX = (x - cx) / (w * 0.4);
  const relY = (y - cy) / (h * 0.4);

  // Draw stylized 'S'
  const inS = (
    (Math.abs(relY + 0.5) < 0.25 && relX > -0.7 && relX < 0.7) || // top bar
    (Math.abs(relY) < 0.22 && relX > -0.6 && relX < 0.6) ||       // middle bar
    (Math.abs(relY - 0.5) < 0.25 && relX > -0.7 && relX < 0.7) || // bottom bar
    (relX < -0.35 && relY > -0.55 && relY < 0.05) ||              // top left stem
    (relX > 0.35 && relY > -0.05 && relY < 0.55)                  // bottom right stem
  );

  if (inS) {
    return [255, 255, 255, 255]; // Crisp white for letter
  }

  return [red, green, blue, 255];
}

const assetsDir = path.join(__dirname, 'extension', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

[16, 32, 48, 128].forEach(size => {
  const png = createPng(size, size, getPixel);
  const filePath = path.join(assetsDir, `icon${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log(`Generated ${filePath} (${size}x${size})`);
});
