import * as THREE from 'three';

const PRESETS = {
  marble: [0xf1eee5, 0.32, 0.02], concrete: [0xb8b5ad, 0.9, 0],
  glass: [0x83a9ba, 0.18, 0.12], paintedMetal: [0xe8e8e8, 0.3, 0.42],
  carPaint: [0xffffff, 0.22, 0.55], rubber: [0x17191b, 0.94, 0],
  asphalt: [0x34383b, 0.98, 0], wood: [0x76563a, 0.82, 0],
  leaves: [0x477448, 0.92, 0], plastic: [0xddddda, 0.48, 0],
  chrome: [0xbfc7ca, 0.2, 0.92], dark: [0x202528, 0.78, 0.08],
  white: [0xf2f0e9, 0.42, 0.04], red: [0xb52c2c, 0.34, 0.08],
  amber: [0xffc247, 0.32, 0.04], green: [0x287b4a, 0.42, 0.04]
};

export class MaterialFactory {
  constructor() { this.cache = new Map(); }
  get(kind, color) {
    const preset = PRESETS[kind] ?? PRESETS.concrete;
    const resolvedColor = color ?? preset[0];
    const key = kind + ':' + resolvedColor;
    if (!this.cache.has(key)) {
      const options = { color: resolvedColor, roughness: preset[1], metalness: preset[2] };
      if (kind === 'glass') {
        options.transparent = true; options.opacity = 0.58; options.depthWrite = false;
        options.side = THREE.DoubleSide;
      }
      if (kind === 'carPaint') {
        this.cache.set(key, new THREE.MeshPhysicalMaterial({
          ...options, clearcoat: 0.8, clearcoatRoughness: 0.2
        }));
      } else this.cache.set(key, new THREE.MeshStandardMaterial(options));
    }
    return this.cache.get(key);
  }
  dispose() { for (const material of this.cache.values()) material.dispose(); this.cache.clear(); }
  get size() { return this.cache.size; }
}
