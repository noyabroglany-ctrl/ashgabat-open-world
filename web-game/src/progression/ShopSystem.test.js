import test from 'node:test';
import assert from 'node:assert/strict';
import { EconomySystem } from './EconomySystem.js';
import { ShopSystem } from './ShopSystem.js';

test('shop purchase deducts money and adds an item to inventory', () => {
  const economy = new EconomySystem(200);
  const shop = new ShopSystem();
  const receipt = shop.purchase('bike', economy);
  assert.equal(receipt.price, 180);
  assert.equal(economy.balance, 20);
  assert.equal(shop.inventory.bike, 1);
});

test('shop prevents duplicate unique items and unaffordable purchases', () => {
  const economy = new EconomySystem(200);
  const shop = new ShopSystem();
  assert.ok(shop.purchase('cityMap', economy));
  const balance = economy.balance;
  assert.equal(shop.purchase('cityMap', economy), false);
  assert.equal(shop.purchase('bike', economy), false);
  assert.equal(economy.balance, balance);
});

test('shop supports stackable purchases and restores inventory safely', () => {
  const economy = new EconomySystem(40);
  const shop = new ShopSystem();
  assert.ok(shop.purchase('water', economy));
  assert.ok(shop.purchase('water', economy));
  assert.ok(shop.purchase('meal', economy));
  assert.deepEqual(shop.serialize(), { bike: 0, cityMap: 0, water: 2, meal: 1 });
  const restored = new ShopSystem();
  assert.equal(restored.restore(shop.serialize()), true);
  assert.equal(restored.inventory.water, 2);
  assert.equal(restored.restore({ bike: 2 }), false);
  assert.equal(restored.inventory.water, 2);
});
