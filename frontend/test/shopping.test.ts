import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blankToNull, countToBuy, groupShopping, knownAisles } from '../src/logic/shopping.ts';
import type { ShoppingItem } from '../src/types.ts';

function item(id: number, name: string, aisle: string | null, extra: Partial<ShoppingItem> = {}): ShoppingItem {
  return { id, name, amount: null, unit: null, aisle, in_pantry: false, checked: false, source: null, ...extra };
}

const items = [
  item(1, 'Onions', 'Produce'),
  item(2, 'Milk', 'Dairy', { checked: true }),
  item(3, 'Flour', 'Baking', { in_pantry: true }),
  item(4, 'Green beans', 'Produce'),
  item(5, 'Batteries', null),
  item(6, 'Sugar', 'Baking', { in_pantry: true, checked: true }),
];

test('aisles keep the order they first appear in, and the kitchen group is last', () => {
  const g = groupShopping(items);
  assert.deepEqual(g.toBuy.map((x) => x.title), ['Produce', 'Dairy', 'Other']);
  assert.deepEqual(g.toBuy[0].items.map((i) => i.name), ['Onions', 'Green beans']);
  assert.equal(g.inKitchen!.title, 'Already in my kitchen');
  assert.deepEqual(g.inKitchen!.items.map((i) => i.name), ['Flour', 'Sugar']);
});

test('checked rows can be hidden, and an empty kitchen group is none', () => {
  const g = groupShopping(items, false);
  assert.deepEqual(g.toBuy.map((x) => x.title), ['Produce', 'Other']);
  assert.deepEqual(g.inKitchen!.items.map((i) => i.name), ['Flour']);
  assert.equal(groupShopping([item(1, 'A', 'X')]).inKitchen, null);
});

test('to buy counts unchecked rows not already in the kitchen', () => {
  assert.equal(countToBuy(items), 3);
});

test('aisle suggestions come from both lists, A to Z, once each', () => {
  assert.deepEqual(knownAisles(items, [{ aisle: 'Spices' }, { aisle: ' Dairy ' }, { aisle: null }]), ['Baking', 'Dairy', 'Produce', 'Spices']);
});

test('blank fields are sent as null', () => {
  assert.equal(blankToNull('  '), null);
  assert.equal(blankToNull(undefined), null);
  assert.equal(blankToNull(' 2 '), '2');
});
