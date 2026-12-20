import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categoriesOf, recipeRows, sortCategories } from '../src/logic/recipes.ts';
import type { RecipeSummary } from '../src/types.ts';

const recipes: RecipeSummary[] = [
  { id: 1, name: 'Tomato Soup', category: 'Soup', subcategory: null },
  { id: 2, name: 'Roast Chicken', category: 'Main dish', subcategory: 'Chicken' },
  { id: 3, name: 'Chili', category: 'Main dish', subcategory: 'Beef' },
  { id: 4, name: 'Mystery Bake', category: null, subcategory: null },
  { id: 5, name: 'Plain Pasta', category: 'Main dish', subcategory: null },
];

test('categories are A to Z with Uncategorized last', () => {
  assert.deepEqual(categoriesOf(recipes), ['Main dish', 'Soup', 'Uncategorized']);
  assert.deepEqual(sortCategories(['Uncategorized', 'b', 'A']), ['A', 'b', 'Uncategorized']);
});

test('rows are headings then recipes by subcategory (none last) and name', () => {
  const rows = recipeRows(recipes, null, '');
  assert.deepEqual(
    rows.map((r) => r.label),
    ['Main dish', 'Beef / Chili', 'Chicken / Roast Chicken', 'Plain Pasta', 'Soup', 'Tomato Soup', 'Uncategorized', 'Mystery Bake'],
  );
});

test('a category chip and the search filter the rows', () => {
  assert.deepEqual(recipeRows(recipes, 'Soup', '').map((r) => r.label), ['Soup', 'Tomato Soup']);
  assert.deepEqual(recipeRows(recipes, 'Uncategorized', '').map((r) => r.label), ['Uncategorized', 'Mystery Bake']);
  assert.deepEqual(recipeRows(recipes, null, 'chi').map((r) => r.label), ['Main dish', 'Beef / Chili', 'Chicken / Roast Chicken']);
  assert.deepEqual(recipeRows(recipes, 'Soup', 'chili'), []);
});

test('names with numbers sort naturally', () => {
  const rows = recipeRows(
    [
      { id: 1, name: 'Stew 10', category: 'Soup', subcategory: null },
      { id: 2, name: 'stew 2', category: 'Soup', subcategory: null },
    ],
    null,
    '',
  );
  assert.deepEqual(rows.map((r) => r.label), ['Soup', 'stew 2', 'Stew 10']);
});
