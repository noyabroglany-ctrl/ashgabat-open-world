export const NPC_TYPES = Object.freeze([
  'pedestrian', 'officeWorker', 'shopkeeper', 'restaurantWorker', 'student',
  'tourist', 'busPassenger', 'parkVisitor', 'securityStaff', 'deliveryWorker'
]);

const NAMES = Object.freeze({
  pedestrian: ['Merdan', 'Aýlar', 'Oguljennet', 'Döwlet'],
  officeWorker: ['Mähri', 'Serdar', 'Ogulşat', 'Maksat'],
  shopkeeper: ['Gülnar', 'Begenç', 'Leýli', 'Arslan'],
  restaurantWorker: ['Aýgül', 'Myrat', 'Jeren', 'Kerim'],
  student: ['Selbi', 'Oraz', 'Mähri', 'Batyr'],
  tourist: ['Nazar', 'Elena', 'Timur', 'Amina'],
  busPassenger: ['Döwlet', 'Şirin', 'Maksat', 'Jennet'],
  parkVisitor: ['Gülşat', 'Berdimyrat', 'Aýna', 'Sapar'],
  securityStaff: ['Annageldi', 'Merdan', 'Ogulnabat', 'Rahman'],
  deliveryWorker: ['Yhlas', 'Maksat', 'Jeren', 'Arslan']
});

const ROLE_LABELS = Object.freeze({
  pedestrian: 'Pyýada', officeWorker: 'Ofis işgäri', shopkeeper: 'Dükançy',
  restaurantWorker: 'Restoran işgäri', student: 'Talyplar', tourist: 'Syýahatçy',
  busPassenger: 'Ýolagçy', parkVisitor: 'Seýilgäh myhmany',
  securityStaff: 'Howpsuzlyk işgäri', deliveryWorker: 'Eltip beriji'
});

export function createNPCMetadata(index, npcType = NPC_TYPES[index % NPC_TYPES.length], options = {}) {
  const names = NAMES[npcType] ?? NAMES.pedestrian;
  return {
    npcId: options.npcId ?? 'npc-' + index,
    npcType,
    displayName: options.displayName ?? names[index % names.length],
    roleLabel: ROLE_LABELS[npcType] ?? ROLE_LABELS.pedestrian,
    characterModel: options.characterModel ?? '/assets/characters/player.glb',
    animationSet: options.animationSet ?? 'ara3d-human-locomotion',
    movementSpeed: options.movementSpeed ?? (0.82 + ((index * 17) % 39) / 100),
    currentState: 'walking',
    currentLocation: options.currentLocation ?? 'Aşgabat şäheri',
    dailySchedule: options.dailySchedule ?? [],
    interactionProfile: options.interactionProfile ?? { topics: ['greeting', 'directions', 'nearby', 'shops', 'transport', 'general'] },
    dialogueSeed: index * 13 + npcType.length
  };
}
