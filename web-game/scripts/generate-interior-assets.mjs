import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildInteriorAsset, INTERIOR_ASSET_TYPES } from '../src/interiors/InteriorAssetPack.js';
const output = join(process.cwd(), 'public', 'assets', 'interiors');
await mkdir(output, { recursive: true });
for (const type of INTERIOR_ASSET_TYPES) {
  const data = buildInteriorAsset(type);
  if (data.toString('ascii', 0, 4) !== 'glTF' || data.readUInt32LE(4) !== 2 || data.readUInt32LE(8) !== data.length) {
    throw new Error('Generated GLB validation failed: ' + type);
  }
  await writeFile(join(output, type + '.glb'), data);
  process.stdout.write('Generated ' + type + '.glb (' + data.length + ' bytes)\\n');
}
