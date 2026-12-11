import test from 'node:test';
import assert from 'node:assert/strict';
import { NavigationSystem } from './NavigationSystem.js';

test('navigation calculates distance and heading to active waypoint',()=>{
 const nav=new NavigationSystem([{id:'market',name:'Bazaar',x:3,z:4}]);
 const info=nav.read({x:0,z:0});
 assert.equal(info.distance,5);
 assert.equal(info.waypoint.name,'Bazaar');
 assert.ok(Number.isFinite(info.heading));
});
test('navigation rejects invalid waypoint and supports clearing target',()=>{
 const nav=new NavigationSystem();
 assert.equal(nav.setWaypoint({id:'bad',name:'Bad',x:NaN,z:0}),false);
 assert.equal(nav.setWaypoint('market'),false);
 assert.equal(nav.clear(),true);
 assert.equal(nav.read({x:0,z:0}),null);
});