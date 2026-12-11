import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { resolveAnimationClip } from '../src/player/AnimationClipMap.js';
const file = resolve(process.argv[2] ?? 'public/assets/characters/player.glb');
const size = statSync(file).size;
if (size < 1024) throw new Error('Player GLB faýly garaşylýan ölçegden kiçi.');
const bytes = readFileSync(file);
if (bytes.toString('ascii', 0, 4) !== 'glTF') throw new Error('GLB magic header nädogry.');
if (bytes.readUInt32LE(4) !== 2) throw new Error('Diňe glTF 2.0 GLB kabul edilýär.');
if (bytes.readUInt32LE(8) !== bytes.length) throw new Error('GLB uzynlygy header bilen gabat gelenok.');
const jsonLength = bytes.readUInt32LE(12);
const jsonChunk = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength).trim());
if (!Array.isArray(jsonChunk.skins) || jsonChunk.skins.length === 0) throw new Error('GLB-de skeletal skin tapylmady.');
if (!Array.isArray(jsonChunk.animations) || jsonChunk.animations.length === 0) throw new Error('GLB-de animasiýa tapylmady.');
const clips = jsonChunk.animations.map((animation) => ({ name: animation.name ?? '' }));
for (const required of ['idle', 'walk', 'run', 'jump']) {
  if (!resolveAnimationClip(clips, required)) {
    throw new Error('GLB-de zerur animasiýa ýok: ' + required + '. Bar bolanlar: ' + clips.map((clip) => clip.name).join(', '));
  }
}
console.log('GLB OK:', file);
console.log('Size:', size, 'bytes');
console.log('Skins:', jsonChunk.skins.length);
console.log('Animations:', clips.map((clip) => clip.name).join(', '));
