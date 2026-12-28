import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { readNotes, validSize } from './notes.mjs';

// Run after adding screenshots. Builds use the saved dimensions without contacting S3.
const manifest = new URL('../src/lib/note-image-sizes.json', import.meta.url);
const sizes = JSON.parse(await readFile(manifest, 'utf8'));
const sources = new Set();
for (const note of await readNotes()) {
  for (const src of note.images) sources.add(src);
}

async function dimensions(src) {
  // The PNG header contains the width and height in its first 24 bytes.
  const headers = src.endsWith('.png') ? { Range: 'bytes=0-23' } : {};
  const response = await fetch(src, { headers, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.toString('ascii', 12, 16) === 'IHDR') {
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  }
  const image = await sharp(bytes).metadata();
  return [image.autoOrient.width, image.autoOrient.height];
}

const pending = [...sources].filter((src) => !validSize(sizes[src]));
async function worker() {
  while (pending.length) {
    const src = pending.pop();
    try {
      sizes[src] = await dimensions(src);
    } catch (error) {
      console.error(src, error.message);
      process.exitCode = 1;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const rows = [...sources]
  .sort()
  .filter((src) => sizes[src])
  .map((src) => `  ${JSON.stringify(src)}: [${sizes[src].join(', ')}]`);
await writeFile(manifest, `{\n${rows.join(',\n')}\n}\n`);
console.log(`Found dimensions for ${rows.length} of ${sources.size} note images.`);
