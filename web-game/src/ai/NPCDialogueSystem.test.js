import test from 'node:test';
import assert from 'node:assert/strict';
import { NPCDialogueSystem } from './NPCDialogueSystem.js';

test('offline dialogue is localized, role-specific and exposes all requested topics', () => {
  const dialogue = new NPCDialogueSystem(null);
  const shopkeeper = dialogue.build({ npcId: 'npc-shop', npcType: 'shopkeeper', displayName: 'Gülnar', roleLabel: 'Dükançy' });
  const student = dialogue.build({ npcId: 'npc-student', npcType: 'student', displayName: 'Selbi', roleLabel: 'Talyplar' });
  assert.equal(shopkeeper.name, 'Gülnar');
  assert.notEqual(shopkeeper.text, student.text);
  assert.deepEqual(shopkeeper.options.map((option) => option.id), ['greeting', 'directions', 'nearby', 'shops', 'transport', 'general']);
  assert.ok(shopkeeper.text.length > 0);
});
