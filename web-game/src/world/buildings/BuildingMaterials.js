import * as THREE from 'three';

function makeTexture(kind, channel, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  const image = context.createImageData(size, size);
  const seed = kind.split('').reduce((sum, char) => sum + char.charCodeAt(0), 17);
  const noise = (x, y) => {
    const v = Math.sin((x + seed) * 127.1 + (y + seed) * 311.7) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const n = noise(x, y);
      const vein = Math.sin(x * 0.115 + Math.sin(y * 0.047 + seed) * 5.2) +
        Math.sin(y * 0.08 + x * 0.025) * 0.32;
      let value = 128, r = 128, g = 128, b = 128;
      if (channel === 'color') {
        if (kind === 'marble' || kind === 'polished') {
          const shade = Math.max(-1, Math.min(1, vein * 0.22 + n * 0.035));
          r = 239 + shade * 18; g = 236 + shade * 17; b = 226 + shade * 16;
        } else if (kind === 'asphalt') {
          value = 68 + n * 12; r = value; g = value + 3; b = value + 6;
        } else if (kind === 'concrete' || kind === 'stone') {
          value = 190 + n * 13; r = value; g = value - 3; b = value - 9;
        } else if (kind === 'tile') {
          const grout = x % 32 < 2 || y % 32 < 2;
          value = grout ? 142 : 205 + n * 5; r = value; g = value - 2; b = value - 8;
        }
      } else if (channel === 'normal') {
        const nx = noise(x + 1, y) - noise(x - 1, y);
        const ny = noise(x, y + 1) - noise(x, y - 1);
        r = 128 + nx * 18; g = 128 + ny * 18; b = 250 - Math.abs(nx + ny) * 4;
      } else if (channel === 'roughness') {
        value = kind === 'polished' ? 34 + Math.abs(n) * 18 :
          kind === 'asphalt' ? 220 + n * 12 : 165 + n * 22;
        r = g = b = value;
      } else if (channel === 'ao') {
        const edge = Math.min(x, y, size - 1 - x, size - 1 - y) / (size * 0.12);
        value = 225 - Math.max(0, 1 - edge) * 42 + n * 5;
        r = g = b = value;
      }
      image.data[i] = Math.max(0, Math.min(255, r));
      image.data[i + 1] = Math.max(0, Math.min(255, g));
      image.data[i + 2] = Math.max(0, Math.min(255, b));
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = channel === 'color' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 2;
  return texture;
}

function pbr(kind, baseColor, roughness, metalness = 0, physical = false) {
  const map = makeTexture(kind, 'color');
  const material = physical
    ? new THREE.MeshPhysicalMaterial({ color: baseColor, roughness, metalness, clearcoat: 0.32, clearcoatRoughness: 0.28 })
    : new THREE.MeshStandardMaterial({ color: baseColor, roughness, metalness });
  material.map = map;
  material.normalMap = makeTexture(kind, 'normal');
  material.normalScale.set(0.28, 0.28);
  material.roughnessMap = makeTexture(kind, 'roughness');
  material.aoMap = makeTexture(kind, 'ao');
  material.aoMapIntensity = 0.32;
  return material;
}

export function createBuildingMaterials() {
  const marble = pbr('marble', 0xffffff, 0.34);
  const polishedMarble = pbr('polished', 0xffffff, 0.18, 0.04, true);
  const concrete = pbr('concrete', 0xffffff, 0.9);
  const stone = pbr('stone', 0xffffff, 0.82);
  const asphalt = pbr('asphalt', 0xffffff, 0.96, 0, true);
  asphalt.emissive = new THREE.Color(0x111923);
  asphalt.emissiveIntensity = 0.16;
  for (const texture of [asphalt.map, asphalt.normalMap, asphalt.roughnessMap, asphalt.aoMap]) {
    if (texture) texture.repeat.set(2, 60);
  }
  const ceramic = pbr('tile', 0xffffff, 0.48);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x8aa9b7, roughness: 0.2, metalness: 0.12,
    clearcoat: 0.9, clearcoatRoughness: 0.12, reflectivity: 0.75
  });
  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: 0x263d4a, roughness: 0.16, metalness: 0.18,
    clearcoat: 1, clearcoatRoughness: 0.1, reflectivity: 0.85
  });
  glass.side = darkGlass.side = THREE.DoubleSide;
  const metal = new THREE.MeshStandardMaterial({ color: 0xb69a66, roughness: 0.38, metalness: 0.72 });
  const roadPaint = new THREE.MeshStandardMaterial({ color: 0xf4eddb, roughness: 0.72 });
  const grass = new THREE.MeshStandardMaterial({ color: 0x647b50, roughness: 1 });
  const soil = new THREE.MeshStandardMaterial({ color: 0x8b7659, roughness: 1 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x71523a, roughness: 0.92 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x55784e, roughness: 0.96 });
  const flowerA = new THREE.MeshStandardMaterial({ color: 0xc96f77, roughness: 0.8 });
  const flowerB = new THREE.MeshStandardMaterial({ color: 0xe6c16c, roughness: 0.8 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0x303b3d, roughness: 0.55, metalness: 0.3 });
  return { marble, polishedMarble, concrete, stone, asphalt, ceramic, glass, darkGlass, metal, roadPaint, grass, soil, wood, leaf, flowerA, flowerB, lamp };
}
