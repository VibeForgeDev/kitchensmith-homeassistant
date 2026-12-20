import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterPantry, groupPantry, isPantryShow, parseAddedOn } from '../src/logic/pantry.ts';
import type { PantryItem } from '../src/types.ts';

function p(id: number, name: string, aisle: string | null, on_hand: boolean): PantryItem {
  return { id, name, aisle, on_hand, added_on: null, exact_match: false };
}

const items = [p(1, 'Flour', 'Baking', true), p(2, 'Baking soda', 'Baking', false), p(3, 'Cumin', 'Spices', true), p(4, 'Foil', null, true)];

test('the filter shows on hand, out or all, and search matches names', () => {
  assert.deepEqual(filterPantry(items, 'on_hand').map((i) => i.id), [1, 3, 4]);
  assert.deepEqual(filterPantry(items, 'out').map((i) => i.id), [2]);
  assert.deepEqual(filterPantry(items, 'all', 'BAK').map((i) => i.id), [2]);
  assert.deepEqual(filterPantry(items, 'all', '  ').length, 4);
});

test('groups are aisles A to Z with Other last, names A to Z', () => {
  const g = groupPantry(items);
  assert.deepEqual(g.map((x) => x.title), ['Baking', 'Spices', 'Other']);
  assert.deepEqual(g[0].items.map((i) => i.name), ['Baking soda', 'Flour']);
});

test('the added date is YYYY-MM-DD, blank, or refused', () => {
  assert.equal(parseAddedOn('2026-12-01'), '2026-12-01');
  assert.equal(parseAddedOn(' '), null);
  assert.equal(parseAddedOn('2026-02-30'), undefined);
  assert.equal(parseAddedOn('12/01/2026'), undefined);
});

test('show values', () => {
  assert.ok(isPantryShow('out'));
  assert.ok(!isPantryShow('everything'));
});
