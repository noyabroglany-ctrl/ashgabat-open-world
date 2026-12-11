import * as THREE from 'three';
import { MaterialFactory } from './MaterialFactory.js';
import { createRandom } from './SeededRandom.js';
import { addBox, addCylinder, addSphere, setModelMetadata } from './GeometryUtils.js';
import { AssetRegistry } from './AssetRegistry.js';

const QUALITY = { LOW: 6, MEDIUM: 10, HIGH: 18 };
const clampQuality = value => QUALITY[String(value ?? 'MEDIUM').toUpperCase()] ? String(value ?? 'MEDIUM').toUpperCase() : 'MEDIUM';

export class ProceduralAssetFactory {
  constructor(materials = new MaterialFactory()) { this.materials = materials; this.registry = new AssetRegistry(); this.registerAll(); }
  mat(kind, color) { return this.materials.get(kind, color); }
  base(category, options = {}) {
    const quality = clampQuality(options.quality), seed = Number.isFinite(options.seed) ? options.seed : 1;
    const root = new THREE.Group(); root.name = category;
    root.userData.asset = { category, quality, generationSeed: seed, units: 'meters', license: 'Original procedural geometry; project-owned' };
    if (options.scale && Number.isFinite(options.scale)) root.scale.setScalar(options.scale);
    return { root, quality, detail: QUALITY[quality], seed, random: createRandom(seed), color: options.color };
  }
  registerAll() {
    const entries = {
      sedan: o => this.createSedan(o), compactCar: o => this.createCompactCar(o), suv: o => this.createSUV(o),
      taxi: o => this.createTaxi(o), cityBus: o => this.createCityBus(o), deliveryVan: o => this.createDeliveryVan(o),
      modernBuilding: o => this.createModernBuilding(o), marbleBuilding: o => this.createMarbleBuilding(o),
      shopBuilding: o => this.createShopBuilding(o), tree: o => this.createTree(o), bush: o => this.createBush(o),
      bench: o => this.createBench(o), streetLamp: o => this.createStreetLamp(o),
      trafficLight: o => this.createTrafficLight(o), busStop: o => this.createBusStop(o)
    };
    for (const [id, factory] of Object.entries(entries)) this.registry.register(id, factory, { category: id });
  }
  createVehicle(type, options = {}) {
    const { root, quality, detail, seed, random, color } = this.base(type, options);
    const isBus = type === 'cityBus', isVan = type === 'deliveryVan', isSuv = type === 'suv';
    const width = isBus ? 2.5 : isVan ? 2.05 : isSuv ? 2.05 : type === 'compactCar' ? 1.72 : 1.86;
    const length = isBus ? 10.5 : isVan ? 5.2 : isSuv ? 4.65 : type === 'compactCar' ? 3.55 : 4.45;
    const height = isBus ? 3.15 : isVan ? 2.35 : isSuv ? 1.9 : 1.48;
    const paint = this.mat(isBus ? 'white' : 'carPaint', color ?? (type === 'taxi' ? 0xd9b52d : isBus ? 0xf0f0e9 : 0xe8e8e8));
    const dark = this.mat('dark'), glass = this.mat('glass'), rubber = this.mat('rubber'), chrome = this.mat('chrome');
    const lights = this.mat('white', 0xf8e7bd), tail = this.mat('red'), green = this.mat('green', 0x25824c);
    addBox(root, 'Body', paint, [width, height * .43, length], [0, height * .43, 0]);
    addBox(root, 'LowerBody', chrome, [width * .98, .18, length * .96], [0, height * .2, 0]);
    const cabinLength = isBus ? 7.7 : length * .53, cabinHeight = isBus ? 1.55 : height * .47;
    addBox(root, 'CabinGlass', glass, [width * .88, cabinHeight, cabinLength], [0, height * .73, isBus ? -.15 : -.08]);
    if (!isBus) addBox(root, 'Roof', paint, [width * .82, .12, cabinLength * .83], [0, height * .99, -.08]);
    if (isBus) {
      addBox(root, 'BusGreenStripe', green, [width + .015, .18, length * .91], [0, height * .39, 0]);
      for (let z = -length * .39; z <= length * .39; z += 1.35) {
        addBox(root, 'PassengerWindow', glass, [.025, .86, .95], [-width / 2 - .012, height * .73, z]);
        addBox(root, 'PassengerWindow', glass, [.025, .86, .95], [width / 2 + .012, height * .73, z]);
      }
    } else {
      addBox(root, 'Windshield', glass, [width * .79, cabinHeight * .8, .035], [0, height * .76, length * .24]);
      addBox(root, 'RearWindow', glass, [width * .75, cabinHeight * .72, .035], [0, height * .75, -length * .31]);
      for (const side of [-1, 1]) {
        addBox(root, 'SideWindow', glass, [.025, cabinHeight * .65, cabinLength * .78], [side * width * .45, height * .75, -.08]);
        addBox(root, 'Mirror', chrome, [.16, .12, .22], [side * width * .56, height * .69, length * .2]);
      }
      addBox(root, 'Dashboard', dark, [width * .72, .12, .34], [0, height * .48, length * .18]);
      for (const side of [-1, 1]) addBox(root, 'InteriorSeat', dark, [.58, .48, .48], [side * width * .22, height * .53, -.12]);
    }
    addBox(root, 'FrontBumper', chrome, [width * 1.01, .16, .16], [0, height * .22, length * .51]);
    addBox(root, 'RearBumper', chrome, [width * 1.01, .16, .16], [0, height * .22, -length * .51]);
    for (const side of [-1, 1]) {
      addBox(root, 'Headlight', lights, [.32, .15, .055], [side * width * .34, height * .39, length * .505]);
      addBox(root, 'Taillight', tail, [.28, .2, .055], [side * width * .35, height * .39, -length * .505]);
    }
    const wheelRadius = isBus ? .52 : .34, wheelWidth = isBus ? .22 : .18;
    const wheelPositions = isBus ? [-length * .34, length * .34] : [-length * .34, length * .34];
    for (const z of wheelPositions) for (const side of [-1, 1]) {
      const wheel = addCylinder(root, 'Wheel', rubber, wheelRadius, wheelRadius, wheelWidth, [side * (width / 2 + .015), wheelRadius, z], detail);
      wheel.rotation.z = Math.PI / 2;
      const hub = addCylinder(root, 'WheelHub', chrome, wheelRadius * .48, wheelRadius * .48, wheelWidth * 1.08, [side * (width / 2 + .02), wheelRadius, z], detail);
      hub.rotation.z = Math.PI / 2;
      wheel.userData.rotates = true;
    }
    if (type === 'taxi') addBox(root, 'TaxiRoofSign', this.mat('amber'), [.55, .15, .24], [0, height + .08, 0]);
    if (isVan) addBox(root, 'CargoPanel', paint, [width * .9, .7, length * .46], [0, height * .75, -.14]);
    root.userData.asset.dimensions = { width, height: height + (type === 'taxi' ? .23 : 0), length };
    root.scale.multiplyScalar(options.scale ?? 1);
    return setModelMetadata(root, 'vehicles', seed, quality);
  }
  createSedan(o = {}) { return this.createVehicle('sedan', o); }
  createCompactCar(o = {}) { return this.createVehicle('compactCar', o); }
  createSUV(o = {}) { return this.createVehicle('suv', o); }
  createTaxi(o = {}) { return this.createVehicle('taxi', o); }
  createCityBus(o = {}) { return this.createVehicle('cityBus', o); }
  createDeliveryVan(o = {}) { return this.createVehicle('deliveryVan', o); }
  createBuilding(type, options = {}) {
    const { root, quality, detail, seed, random, color } = this.base(type, options);
    const width = 12 + random() * 8, depth = 10 + random() * 7, floors = 3 + Math.floor(random() * 8), floorHeight = 3.1, height = floors * floorHeight;
    const wall = this.mat(type === 'marbleBuilding' ? 'marble' : 'concrete', color);
    const glass = this.mat('glass'), trim = this.mat('chrome'), dark = this.mat('dark');
    addBox(root, 'Foundation', this.mat('concrete'), [width + .8, .45, depth + .8], [0, .225, 0]);
    addBox(root, 'Walls', wall, [width, height, depth], [0, height / 2 + .45, 0]);
    for (let floor = 0; floor < floors; floor++) {
      const y = .85 + floor * floorHeight + 1.05;
      for (const side of [-1, 1]) for (let x = -width / 2 + 1.25; x < width / 2 - .5; x += 2.15) {
        addBox(root, 'FacadeWindow', glass, [1.15, 1.65, .045], [x, y, side * (depth / 2 + .026)]);
        addBox(root, 'FacadeFrame', trim, [1.22, .055, .06], [x, y + .86, side * (depth / 2 + .06)]);
      }
      for (let side of [-1, 1]) for (let z = -depth / 2 + 1.1; z < depth / 2 - .5; z += 2.15)
        addBox(root, 'SideWindow', glass, [.045, 1.65, 1.15], [side * (width / 2 + .026), y, z]);
    }
    addBox(root, 'Roof', trim, [width + .3, .28, depth + .3], [0, height + .58, 0]);
    addBox(root, 'EntranceDoor', dark, [1.8, 2.5, .08], [0, 1.7, depth / 2 + .06]);
    if (type === 'shopBuilding') addBox(root, 'ShopSign', this.mat('green'), [width * .6, .48, .12], [0, 3.2, depth / 2 + .1]);
    if (type === 'modernBuilding') addBox(root, 'RoofCore', wall, [width * .32, 1.4, depth * .32], [0, height + 1.35, 0]);
    root.userData.asset.dimensions = { width, height: height + 1, depth, floors };
    root.scale.multiplyScalar(options.scale ?? 1);
    return setModelMetadata(root, 'buildings', seed, quality);
  }
  createModernBuilding(o = {}) { return this.createBuilding('modernBuilding', o); }
  createMarbleBuilding(o = {}) { return this.createBuilding('marbleBuilding', o); }
  createShopBuilding(o = {}) { return this.createBuilding('shopBuilding', o); }
  createTree(options = {}) {
    const { root, quality, detail, seed, random } = this.base('tree', options);
    const trunkHeight = 2.6 + random() * .8;
    addCylinder(root, 'Trunk', this.mat('wood'), .18, .3, trunkHeight, [0, trunkHeight / 2, 0], detail);
    const crownMaterial = this.mat('leaves');
    for (let i = 0; i < (quality === 'LOW' ? 3 : quality === 'MEDIUM' ? 5 : 8); i++) {
      const angle = random() * Math.PI * 2, radius = random() * .75;
      addSphere(root, 'FoliageCluster', crownMaterial, .8 + random() * .45,
        [Math.cos(angle) * radius, trunkHeight + .55 + random() * .85, Math.sin(angle) * radius], detail);
    }
    return setModelMetadata(root, 'environment', seed, quality);
  }
  createBush(options = {}) {
    const { root, quality, detail, seed, random } = this.base('bush', options);
    for (let i = 0; i < (quality === 'LOW' ? 2 : quality === 'MEDIUM' ? 4 : 7); i++)
      addSphere(root, 'BushCluster', this.mat('leaves'), .42 + random() * .28, [(random() - .5) * .8, .3 + random() * .35, (random() - .5) * .8], detail);
    return setModelMetadata(root, 'environment', seed, quality);
  }
  createBench(options = {}) {
    const { root, quality, seed } = this.base('bench', options), wood = this.mat('wood'), metal = this.mat('paintedMetal');
    addBox(root, 'Seat', wood, [1.8, .12, .48], [0, .52, 0]);
    addBox(root, 'Backrest', wood, [1.8, .58, .1], [0, .88, -.19]);
    for (const x of [-.72, .72]) { addBox(root, 'Leg', metal, [.1, .52, .1], [x, .26, 0]); addBox(root, 'BackSupport', metal, [.08, .65, .08], [x, .7, -.18]); }
    return setModelMetadata(root, 'props', seed, quality);
  }
  createStreetLamp(options = {}) {
    const { root, quality, detail, seed } = this.base('streetLamp', options), metal = this.mat('paintedMetal'), lamp = this.mat('amber');
    addCylinder(root, 'Pole', metal, .075, .12, 5.5, [0, 2.75, 0], detail);
    addBox(root, 'Arm', metal, [.95, .09, .09], [.42, 5.35, 0]);
    addSphere(root, 'LampHead', lamp, .2, [.85, 5.2, 0], detail);
    return setModelMetadata(root, 'props', seed, quality);
  }
  createTrafficLight(options = {}) {
    const { root, quality, detail, seed } = this.base('trafficLight', options), metal = this.mat('dark');
    addCylinder(root, 'Pole', metal, .09, .12, 3.4, [0, 1.7, 0], detail);
    addBox(root, 'SignalHousing', metal, [.42, 1.15, .3], [0, 3.25, 0]);
    for (let i = 0; i < 3; i++) addSphere(root, ['RedSignal', 'AmberSignal', 'GreenSignal'][i], this.mat(['red', 'amber', 'green'][i]), .13, [0, 3.62 - i * .36, .17], detail);
    return setModelMetadata(root, 'props', seed, quality);
  }
  createBusStop(options = {}) {
    const { root, quality, detail, seed } = this.base('busStop', options), metal = this.mat('paintedMetal'), glass = this.mat('glass');
    addBox(root, 'Roof', this.mat('white'), [4.2, .16, 1.65], [0, 2.65, 0]);
    for (const x of [-1.95, 1.95]) addBox(root, 'Support', metal, [.12, 2.55, .12], [x, 1.3, 0]);
    for (const x of [-1.85, 0, 1.85]) addBox(root, 'GlassPanel', glass, [.04, 2.1, 1.42], [x, 1.3, -.55]);
    addBox(root, 'BenchSeat', this.mat('wood'), [2.4, .12, .42], [0, .55, .35]);
    return setModelMetadata(root, 'props', seed, quality);
  }
}
export const defaultAssetFactory = new ProceduralAssetFactory();
