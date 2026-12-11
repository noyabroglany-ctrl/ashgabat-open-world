import test from 'node:test';
import assert from 'node:assert/strict';
import { SurvivalSystem } from './SurvivalSystem.js';
import { ShopSystem } from './ShopSystem.js';
import { EconomySystem } from './EconomySystem.js';

test('hunger and thirst decrease with elapsed gameplay time', () => {
  const survival = new SurvivalSystem();
  survival.update(10);
  assert.equal(survival.hunger, 99.55);
  assert.equal(survival.thirst, 99.25);
});

test('water and meal restore the corresponding survival meter', () => {
  const survival = new SurvivalSystem();
  survival.update(100);
  assert.equal(survival.consumeWater(), true);
  assert.equal(survival.consumeMeal(), true);
  assert.equal(survival.thirst, 92.5);
  assert.equal(survival.hunger, 95.5);
});

test('shop consumes stock only when the matching meter can be restored', () => {
  const shop = new ShopSystem();
  const survival = new SurvivalSystem();
  const economy = new EconomySystem(100);
  assert.ok(shop.purchase('water', economy));
  assert.ok(shop.purchase('meal', economy));
  assert.equal(shop.use('water', survival), false);
  survival.update(100);
  assert.equal(shop.use('water', survival), true);
  assert.equal(shop.use('meal', survival), true);
  assert.equal(shop.inventory.water, 0);
  assert.equal(shop.inventory.meal, 0);
  assert.equal(shop.use('meal', survival), false);
});

test('survival state validates and restores safely', () => {
  const survival = new SurvivalSystem();
  assert.equal(survival.restore({ hunger: 35, thirst: 60 }), true);
  assert.deepEqual(survival.serialize(), { hunger: 35, thirst: 60 });
  assert.equal(survival.restore({ hunger: 101, thirst: 20 }), false);
  assert.deepEqual(survival.serialize(), { hunger: 35, thirst: 60 });
});
