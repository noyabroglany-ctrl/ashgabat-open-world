import test from 'node:test';
import assert from 'node:assert/strict';
import {InteriorCollision} from './InteriorCollision.js';
test('interior collision constrains room bounds and furniture',()=>{
 const c=new InteriorCollision({x:1000,z:1000},14,12,[{x:1001,z:1000,halfWidth:.5,halfDepth:.5}]);
 assert.equal(c.collides({x:1000,z:1000}),false);assert.equal(c.collides({x:1008,z:1000}),true);assert.equal(c.collides({x:1001,z:1000}),true);
});
