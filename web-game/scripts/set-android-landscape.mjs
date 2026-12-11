import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
if (!path) throw new Error('AndroidManifest.xml ýoly görkezilmedi.');
let xml = readFileSync(path, 'utf8');
const start = xml.indexOf('<activity');
const afterName = start < 0 ? '' : xml[start + 9];
const end = start < 0 ? -1 : xml.indexOf('>', start);
if (start < 0 || end < 0 || !/[\\s>]/.test(afterName)) {
  throw new Error('AndroidManifest.xml içinde activity tapylmady.');
}
let tag = xml.slice(start, end + 1);
tag = tag.replace(/android:screenOrientation="[^"]*"/g, '');
tag = tag.slice(0, -1).trimEnd() + ' android:screenOrientation="landscape">';
xml = xml.slice(0, start) + tag + xml.slice(end + 1);
writeFileSync(path, xml);
console.log('Android activity screenOrientation=landscape edildi.');
