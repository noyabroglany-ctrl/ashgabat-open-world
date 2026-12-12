const ROUTINES = Object.freeze({
  pedestrian: [[6, 21, 'walking'], [21, 24, 'goingHome'], [0, 6, 'goingHome']],
  officeWorker: [[6, 8, 'walking'], [8, 17, 'working'], [17, 20, 'walking'], [20, 24, 'goingHome'], [0, 6, 'goingHome']],
  shopkeeper: [[7, 9, 'walking'], [9, 20, 'working'], [20, 24, 'goingHome'], [0, 7, 'goingHome']],
  restaurantWorker: [[8, 10, 'walking'], [10, 23, 'working'], [23, 24, 'goingHome'], [0, 8, 'goingHome']],
  student: [[6, 8, 'walking'], [8, 15, 'working'], [15, 18, 'walking'], [18, 24, 'goingHome'], [0, 6, 'goingHome']],
  tourist: [[8, 17, 'walking'], [17, 22, 'shopping'], [22, 24, 'goingHome'], [0, 8, 'goingHome']],
  busPassenger: [[6, 9, 'walking'], [9, 16, 'shopping'], [16, 20, 'walking'], [20, 24, 'goingHome'], [0, 6, 'goingHome']],
  parkVisitor: [[6, 10, 'walking'], [10, 16, 'sitting'], [16, 22, 'walking'], [22, 24, 'goingHome'], [0, 6, 'goingHome']],
  securityStaff: [[0, 24, 'working']],
  deliveryWorker: [[7, 21, 'walking'], [21, 24, 'goingHome'], [0, 7, 'goingHome']]
});

const LABELS = Object.freeze({
  walking: 'Ýolda', working: 'Işde', shopping: 'Söwda edýär', sitting: 'Dynç alýar',
  goingHome: 'Öýe barýar'
});

export class NPCScheduleSystem {
  getSchedule(npcType) {
    return (ROUTINES[npcType] ?? ROUTINES.pedestrian).map(([start, end, state]) => ({ start, end, state, label: LABELS[state] ?? state }));
  }

  resolve(npcType, hour) {
    const time = ((Number(hour) || 0) % 24 + 24) % 24;
    const schedule = ROUTINES[npcType] ?? ROUTINES.pedestrian;
    const entry = schedule.find(([start, end]) => start <= end ? time >= start && time < end : time >= start || time < end);
    const state = entry?.[2] ?? 'goingHome';
    return { state, label: LABELS[state] ?? state, hour: time, active: state !== 'goingHome' };
  }

  static stateForActivity(activity) {
    return ({ commuting: 'walking', sightseeing: 'walking', exploring: 'walking', dining: 'shopping', resting: 'sitting', studying: 'working', home: 'goingHome' })[activity] ?? activity;
  }
}
