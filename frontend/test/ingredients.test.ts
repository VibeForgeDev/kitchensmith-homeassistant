import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sections, stars, stepServings } from '../src/logic/ingredients.ts';
import type { Ingredient } from '../src/types.ts';

function ing(name: string, section: string | null): Ingredient {
  return { section, name, amount: null, unit: null, text: name, notes: [] };
}

test('consecutive ingredients with one section share a heading', () => {
  const s = sections([ing('chicken', null), ing('butter', null), ing('flour', 'For the gravy'), ing('stock', 'For the gravy'), ing('parsley', null)]);
  assert.deepEqual(
    s.map((x) => [x.title, x.items.map((i) => i.name)]),
    [
      [null, ['chicken', 'butter']],
      ['For the gravy', ['flour', 'stock']],
      [null, ['parsley']],
    ],
  );
  assert.deepEqual(sections([]), []);
});

test('the servings stepper moves by whole servings and never below one', () => {
  assert.equal(stepServings('4', 1), '5');
  assert.equal(stepServings('4', -1), '3');
  assert.equal(stepServings('1', -1), null);
  assert.equal(stepServings('2.5', 1), '4');
  assert.equal(stepServings(null, 1), '1');
  assert.equal(stepServings('a few', -1), null);
});

test('stars show the rating out of five', () => {
  assert.equal(stars(3), '\u2605\u2605\u2605\u2606\u2606');
  assert.equal(stars(null), '');
  assert.equal(stars(9), '\u2605\u2605\u2605\u2605\u2605');
});
