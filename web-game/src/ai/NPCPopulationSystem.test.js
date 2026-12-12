import test from 'node:test';
import assert from 'node:assert/strict';
import { NPCPopulationSystem } from './NPCPopulationSystem.js';

test('population density retains bounded LOW MEDIUM HIGH NPC pools', () => {
  const population = new NPCPopulationSystem('low');
  assert.equal(population.getLimit(), 7);
  population.setLevel('medium'); assert.equal(population.getLimit(), 13);
  population.setLevel('high'); assert.equal(population.getLimit(), 20);
  assert.equal(population.setLevel('ultra'), false);
});

test('population regions distinguish city center, park and residential districts', () => {
  const population = new NPCPopulationSystem('high');
  assert.equal(population.getRegionalTarget({ x: 0, z: 0 }).region, 'cityCenter');
  assert.equal(population.getRegionalTarget({ x: 40, z: 40 }).region, 'park');
  assert.equal(population.getRegionalTarget({ x: 180, z: 180 }).region, 'residential');
});
