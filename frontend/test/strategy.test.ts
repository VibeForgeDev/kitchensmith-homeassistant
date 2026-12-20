import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateDashboard } from '../src/logic/strategy.ts';

test('the dashboard has the five views, each a panel holding one KitchenSmith card', () => {
  const d = generateDashboard({ type: 'custom:kitchensmith' });
  assert.equal(d.title, 'KitchenSmith');
  assert.deepEqual(d.views.map((v) => v.title), ['Today', 'Meals', 'Recipes', 'Shopping', 'Pantry']);
  for (const v of d.views) {
    assert.equal(v.panel, true);
    assert.equal(v.cards.length, 1);
    assert.match(String(v.cards[0].type), /^custom:kitchensmith-[a-z]+-card$/);
  }
});

test('an entry id is passed on to every card', () => {
  const d = generateDashboard({ type: 'custom:kitchensmith', entry_id: 'abc' });
  assert.ok(d.views.every((v) => v.cards[0].entry_id === 'abc'));
});
