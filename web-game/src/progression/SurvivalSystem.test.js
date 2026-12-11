import test from 'node:test';
import assert from 'node:assert/strict';
import { SurvivalSystem } from './SurvivalSystem.js';
import { ShopSystem } from './ShopSystem.js';
import { EconomySystem } from './EconomySystem.js';

test('hunger and thirst decrease with elapsed gameplay time', () => {
  const survival = new SurvivalSystem();
  for (let i = 0; i < 10; i++) survival.update(1);
  assert.ok(Math.abs(survival.hunger - 99.55) < 1e-9);
  assert.ok(Math.abs(survival.thirst - 99.25) < 1e-9);
});

test('water and meal restore the corresponding survival meter', () => {
  const survival = new SurvivalSystem({ hunger: 55, thirst: 40 });
  assert.equal(survival.consumeWater(), true);
  assert.equal(survival.consumeMeal(), true);
  assert.equal(survival.thirst, 85);
  assert.equal(survival.hunger, 95);
});

test('shop consumes stock only when the matching meter can be restored', () => {
  const shop = new ShopSystem(), survival = new SurvivalSystem(), economy = new EconomySystem(100);
  assert.ok(shop.purchase('water', economy)); assert.ok(shop.purchase('meal', economy));
  assert.equal(shop.use('water', survival), false);
  for (let i = 0; i < 100; i++) survival.update(1);
  assert.equal(shop.use('water', survival), true); assert.equal(shop.use('meal', survival), true);
  assert.equal(shop.inventory.water, 0); assert.equal(shop.inventory.meal, 0);
  assert.equal(shop.use('meal', survival), false);
});

test('low hunger and thirst reduce movement speed', () => {
  const survival = new SurvivalSystem({ hunger: 10, thirst: 10 });
  assert.equal(survival.getMovementEffects().speedMultiplier, 0.8);
  assert.equal(survival.getMovementEffects().canRun, true);
});

test('running drains energy, resting restores it and empty energy blocks running', () => {
  const survival = new SurvivalSystem({ hunger: 100, thirst: 100, energy: 20 });
  survival.update(1, { running: true }); assert.equal(survival.energy, 9);
  survival.update(1, { resting: true }); assert.equal(survival.energy, 27);
  survival.restore({ hunger: 100, thirst: 100, energy: 0 });
  assert.equal(survival.getMovementEffects().canRun, false);
});

test('restaurant food and drinks can restore custom amounts', () => {
  const survival = new SurvivalSystem({ hunger: 50, thirst: 40 });
  assert.equal(survival.consumeMeal(35), true); assert.equal(survival.consumeWater(20), true);
  assert.equal(survival.hunger, 85); assert.equal(survival.thirst, 60);
});

test('survival state validates and restores safely with old saves', () => {
  const survival = new SurvivalSystem();
  assert.equal(survival.restore({ hunger: 35, thirst: 60 }), true);
  assert.deepEqual(survival.serialize(), { hunger: 35, thirst: 60, energy: 100 });
  assert.equal(survival.restore({ hunger: 101, thirst: 20 }), false);
  assert.deepEqual(survival.serialize(), { hunger: 35, thirst: 60, energy: 100 });
});
