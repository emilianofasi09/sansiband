import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outDir = path.join(root, 'public', 'icons');
await mkdir(outDir, { recursive: true });

const jobs = [
  ['public/icons/icon.svg', 192, 'icon-192.png'],
  ['public/icons/icon.svg', 512, 'icon-512.png'],
  ['public/icons/icon-maskable.svg', 512, 'icon-maskable-512.png'],
  ['public/icons/icon-maskable.svg', 180, 'apple-touch-icon-180.png'],
  ['public/icons/icon.svg', 32, 'favicon-32.png'],
];

for (const [src, size, name] of jobs) {
  await sharp(path.join(root, src), { density: 420 })
    .resize(size, size)
    .png()
    .toFile(path.join(outDir, name));
  console.log(`icona generata: ${name}`);
}
