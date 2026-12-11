export const VEHICLE_CONFIG = Object.freeze({
  car: { name: 'Sedan', mass: 1450, maxSpeed: 52, acceleration: 5.8, braking: 13, steering: 1.45, wheelbase: 2.65, suspension: 0.16, reverseSpeed: 8 },
  sedan: { name: 'Sedan', mass: 1450, maxSpeed: 52, acceleration: 5.8, braking: 13, steering: 1.45, wheelbase: 2.65, suspension: 0.16, reverseSpeed: 8 },
  suv: { name: 'SUV', mass: 2050, maxSpeed: 48, acceleration: 4.8, braking: 12, steering: 1.25, wheelbase: 2.85, suspension: 0.22, reverseSpeed: 7 },
  taxi: { name: 'City taxi', mass: 1500, maxSpeed: 50, acceleration: 5.5, braking: 13, steering: 1.4, wheelbase: 2.7, suspension: 0.16, reverseSpeed: 8 },
  bus: { name: 'City bus', mass: 8500, maxSpeed: 27, acceleration: 2.3, braking: 8, steering: 0.72, wheelbase: 5.1, suspension: 0.28, reverseSpeed: 4 },
  cityBus: { name: 'City bus', mass: 8500, maxSpeed: 27, acceleration: 2.3, braking: 8, steering: 0.72, wheelbase: 5.1, suspension: 0.28, reverseSpeed: 4 },
  van: { name: 'Delivery van', mass: 2600, maxSpeed: 38, acceleration: 3.6, braking: 10, steering: 1.05, wheelbase: 3.2, suspension: 0.2, reverseSpeed: 6 },
  deliveryVan: { name: 'Delivery van', mass: 2600, maxSpeed: 38, acceleration: 3.6, braking: 10, steering: 1.05, wheelbase: 3.2, suspension: 0.2, reverseSpeed: 6 },
  truck: { name: 'Delivery truck', mass: 5200, maxSpeed: 34, acceleration: 3, braking: 9, steering: .9, wheelbase: 4.1, suspension: .24, reverseSpeed: 5 }
});
export function getVehicleConfig(type) { return VEHICLE_CONFIG[type] ?? VEHICLE_CONFIG.car; }
