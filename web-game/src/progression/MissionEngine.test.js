import test from 'node:test';
import assert from 'node:assert/strict';
import { MissionEngine } from './MissionEngine.js';

test('mission advances objectives and pays reward exactly once', () => {
  const missions = new MissionEngine([{ id:'first', title:'Ilkinji iş', reward:125, objectives:[{id:'talk',type:'talk',target:1},{id:'collect',type:'collect',target:2}] }]);
  assert.equal(missions.active.id,'first');
  assert.equal(missions.record('talk'),false);
  assert.equal(missions.progress('talk'),1);
  assert.equal(missions.record('collect',2),true);
  assert.equal(missions.active,null);
  assert.equal(missions.claimedRewards(),125);
  assert.equal(missions.record('collect',2),false);
  assert.equal(missions.claimedRewards(),125);
});

test('mission state can be restored without accepting malformed progress', () => {
  const source=new MissionEngine([{id:'a',title:'A',reward:10,objectives:[{id:'x',type:'collect',target:3}]}]);
  source.record('collect',1);
  const restored=new MissionEngine(source.definitions);
  assert.equal(restored.restore(source.serialize()),true);
  assert.equal(restored.progress('x'),1);
  assert.equal(restored.restore({activeId:'unknown',progress:{}}),false);
});