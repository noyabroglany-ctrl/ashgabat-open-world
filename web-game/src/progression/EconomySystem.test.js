import test from 'node:test';
import assert from 'node:assert/strict';
import { EconomySystem } from './EconomySystem.js';

test('economy awards mission cash and rejects unaffordable purchases',()=>{
 const economy=new EconomySystem(100);
 assert.equal(economy.buy('sedan',150),false);
 assert.equal(economy.balance,100);
 assert.equal(economy.buy('bike',75),true);
 assert.equal(economy.balance,25);
 assert.deepEqual(economy.owned,['bike']);
 assert.equal(economy.buy('bike',1),false);
 assert.equal(economy.add(50),true);
 assert.equal(economy.balance,75);
});
test('economy restore rejects negative or invalid balances',()=>{
 const economy=new EconomySystem();
 assert.equal(economy.restore({balance:-2,owned:[]}),false);
 assert.equal(economy.restore({balance:250,owned:['bike']}),true);
 assert.equal(economy.balance,250);
});