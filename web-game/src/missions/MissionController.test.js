import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MissionController } from './MissionController.js';

test('completed location objectives are removed from active world markers', () => {
  const controller = new MissionController({
    root: null,
    scene: new THREE.Scene(),
    definitions: [{
      id: 'locations', title: 'Nokatlar', objectives: [
        { id: 'first', type: 'ReachLocation', title: 'Birinji nokat', target: 1, location: { x: 0, z: 0 }, radius: 2 },
        { id: 'second', type: 'ReachLocation', title: 'Ikinji nokat', target: 1, location: { x: 10, z: 0 }, radius: 2 }
      ]
    }]
  });

  controller.update({ x: 0, z: 0 }, 12);
  assert.deepEqual(controller.getMarkerPoints(), [{ x: 10, z: 0 }]);
  controller.dispose();
});

test('visited multi-location targets remain completed after save and restore', () => {
  const definitions = [{
    id: 'walk', title: 'Gezelenç', objectives: [{
      id: 'places', type: 'VisitMultipleLocations', title: 'Iki nokat', target: 2,
      locations: [{ x: 0, z: 0, radius: 2 }, { x: 10, z: 0, radius: 2 }]
    }]
  }];
  const first = new MissionController({ root: null, scene: new THREE.Scene(), definitions });
  first.update({ x: 0, z: 0 }, 12);
  assert.equal(first.manager.progress.walk.values.places, 1);
  const saved = first.snapshot();

  const second = new MissionController({ root: null, scene: new THREE.Scene(), definitions });
  assert.equal(second.restore(saved), true);
  second.update({ x: 0, z: 0 }, 12);
  assert.equal(second.manager.progress.walk.values.places, 1);
  assert.equal(second.manager.states.walk, 'Active');
  assert.deepEqual(second.getMarkerPoints(), [{ x: 10, z: 0, radius: 2 }]);
  first.dispose();
  second.dispose();
});

test('legacy Stage 7 saves infer already-counted visit locations', () => {
  const definitions = [{
    id: 'legacy-walk', title: 'Köne save', objectives: [{
      id: 'places', type: 'VisitMultipleLocations', title: 'Iki nokat', target: 2,
      locations: [{ x: 0, z: 0, radius: 2 }, { x: 10, z: 0, radius: 2 }]
    }]
  }];
  const first = new MissionController({ root: null, scene: new THREE.Scene(), definitions });
  first.update({ x: 0, z: 0 }, 12);
  const legacySave = first.snapshot();
  delete legacySave.visited;

  const restored = new MissionController({ root: null, scene: new THREE.Scene(), definitions });
  assert.equal(restored.restore(legacySave), true);
  restored.update({ x: 0, z: 0 }, 12);
  assert.equal(restored.manager.progress['legacy-walk'].values.places, 1);
  first.dispose();
  restored.dispose();
});

test('repeatable visit-location quests can be completed again', () => {
  const definitions = [
    { id: 'story', title: 'Hekaýa', objectives: [{ id: 'talk', type: 'TalkToNPC', target: 1 }] },
    { id: 'repeat', title: 'Gaýtalanýan gezelenç', sideQuest: true, repeatable: true, objectives: [{
      id: 'places', type: 'VisitMultipleLocations', title: 'Bir nokat', target: 1,
      locations: [{ x: 0, z: 0, radius: 2 }]
    }] }
  ];
  const controller = new MissionController({ root: null, scene: new THREE.Scene(), definitions });
  assert.equal(controller.manager.abandon(), true);
  assert.equal(controller.manager.start('repeat'), true);
  controller.update({ x: 0, z: 0 }, 12);
  assert.equal(controller.manager.states.repeat, 'Available');
  assert.equal(controller.manager.start('repeat'), true);
  controller.update({ x: 0, z: 0 }, 12);
  assert.equal(controller.manager.states.repeat, 'Available');
  controller.dispose();
});
