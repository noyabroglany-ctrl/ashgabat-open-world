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

test('mission status exposes bounded objective progress without leaking mutable state', () => {
  const missions = new MissionEngine([{ id:'markers', title:'Nyşanlary tap', reward:40, objectives:[{id:'markers',type:'collect',target:5}] }]);
  assert.deepEqual(missions.status().objectives[0], {id:'markers',type:'collect',current:0,target:5,complete:false});
  missions.record('collect', 2);
  const status = missions.status();
  assert.equal(status.objectives[0].current, 2);
  assert.equal(status.objectives[0].complete, false);
  status.objectives[0].current = 99;
  assert.equal(missions.progress('markers'), 2);
  missions.record('collect', 3);
  assert.equal(missions.status(), null);
});
