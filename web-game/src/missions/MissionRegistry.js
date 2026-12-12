export const MISSION_DEFINITIONS = Object.freeze([
  { id: 'story-01-new-home', chapter: 1, title: 'Täze ýaşaýyş', description: 'Aşgabatda täze durmuşa başla. Şäheriň merkezi seýilgähine bar, ýaşaýjy bilen tanyş we bir binanyň içine gir.', briefing: 'Aşgabada hoş geldiň! Täze şäherde ilkinji ädimleriňi özüň saýla.', npcDialogue: 'Hoş geldiň! Şäher bilen tanyşmak üçin merkezi seýilgähe baryp gör.', objectives: [
    { id: 'park', type: 'ReachLocation', title: 'Merkezi seýilgähe bar', target: 1, location: { x: 50, z: 50 }, radius: 9 },
    { id: 'resident', type: 'TalkToNPC', title: 'Bir ýaşaýjy bilen gepleş', target: 1 },
    { id: 'building', type: 'EnterBuilding', title: 'Bir binanyň içine gir', target: 1 }
  ], rewards: { money: 120, xp: 100, reputation: 2 }, unlocks: ['story-02-city-life'] },
  { id: 'story-02-city-life', chapter: 2, title: 'Şäheriň durmuşynda', description: 'Şäheriň hyzmat nokatlaryny öwren, dükandan zerur zat satyn al we awtobusa mün.', briefing: 'Indi şäheriň gündelik durmuşyny öwrenmegiň wagty geldi.', objectives: [
    { id: 'shop', type: 'CompleteInteraction', title: 'Dükandan bir zat satyn al', target: 1, interaction: 'purchase' },
    { id: 'bus', type: 'BoardVehicle', title: 'Awtobusa mün', target: 1, vehicle: 'bus' },
    { id: 'district', type: 'ReachLocation', title: 'Täze etraba bar', target: 1, location: { x: 145, z: -145 }, radius: 12 }
  ], rewards: { money: 180, xp: 160, reputation: 3 }, unlocks: ['story-03-your-way'] },
  { id: 'story-03-your-way', chapter: 3, title: 'Öz ýoluňy gur', description: 'Şäheriň dürli ýerlerine aýlan, ulag bilen hereket et we öz geljegiň üçin mümkinçilikleri aç.', briefing: 'Aşgabat indi saňa nätanyş däl. Öňüňde täze mümkinçilikler bar.', objectives: [
    { id: 'drive', type: 'DriveToLocation', title: 'Ulag bilen günorta etraba bar', target: 1, location: { x: 145, z: 145 }, radius: 14 },
    { id: 'visit', type: 'VisitMultipleLocations', title: 'Iki dürli nokada baryp gör', target: 2, locations: [{ x: -145, z: 145, radius: 14 }, { x: 50, z: 50, radius: 12 }] }
  ], rewards: { money: 300, xp: 260, reputation: 5 }, unlocks: [] },
  { id: 'side-city-walk', title: 'Şäher gezelenji', sideQuest: true, repeatable: true, description: 'Iki dürli etraba baryp gör.', objectives: [
    { id: 'places', type: 'VisitMultipleLocations', title: 'Iki nokada baryp gör', target: 2, locations: [{ x: -145, z: -145, radius: 14 }, { x: 145, z: -145, radius: 14 }] }
  ], rewards: { money: 60, xp: 45, reputation: 1 }, unlocks: [] }
]);
export const MISSION_BY_ID = new Map(MISSION_DEFINITIONS.map((item) => [item.id, item]));
