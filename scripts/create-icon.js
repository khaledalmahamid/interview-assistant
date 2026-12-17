const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

if (process.platform !== 'darwin') {
  throw new Error('Run this generator on macOS; the generated build/icon.ico is committed for Windows CI.');
}

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'build', 'icon.png');
const output = path.join(root, 'build', 'icon.ico');
const sizes = [16, 32, 48, 256];
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'interview-assistant-icon-'));

try {
  const images = sizes.map((size) => {
    const file = path.join(temp, `${size}.png`);
    execFileSync('sips', ['-z', String(size), String(size), source, '--out', file], { stdio: 'ignore' });
    return fs.readFileSync(file);
  });
  const headerSize = 6;
  const entrySize = 16;
  let offset = headerSize + entrySize * images.length;
  const header = Buffer.alloc(headerSize + entrySize * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  images.forEach((image, index) => {
    const entry = headerSize + entrySize * index;
    const size = sizes[index];
    header.writeUInt8(size === 256 ? 0 : size, entry);
    header.writeUInt8(size === 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });
  fs.writeFileSync(output, Buffer.concat([header, ...images]));
  console.log(`created: ${output}`);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
