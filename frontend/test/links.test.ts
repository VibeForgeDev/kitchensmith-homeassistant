import { test } from 'node:test';
import assert from 'node:assert/strict';
import { panelTabUrl, tabFromSearch, withoutTab } from '../src/logic/links.ts';

test("a card's + opens the panel's Recipes tab, keeping kiosk mode", () => {
  assert.equal(panelTabUrl('recipes', ''), '/kitchensmith?tab=recipes');
  assert.equal(panelTabUrl('recipes', '?edit=1'), '/kitchensmith?tab=recipes');
  assert.equal(panelTabUrl('recipes', '?kiosk'), '/kitchensmith?tab=recipes&kiosk');
  assert.equal(panelTabUrl('recipes', '?kiosk=false'), '/kitchensmith?tab=recipes');
});

test('the panel reads only a tab it has', () => {
  assert.equal(tabFromSearch('?tab=recipes&kiosk'), 'recipes');
  assert.equal(tabFromSearch('?kiosk&TAB=Pantry'), 'pantry');
  assert.equal(tabFromSearch('?tab=settings'), null);
  assert.equal(tabFromSearch('?tab'), null);
  assert.equal(tabFromSearch(''), null);
});

test('the tab is taken out of the address and the rest kept', () => {
  assert.equal(withoutTab('?tab=recipes&kiosk'), '?kiosk');
  assert.equal(withoutTab('?tab=recipes'), '');
  assert.equal(withoutTab('?kiosk=1&tab=meals&x=2'), '?kiosk=1&x=2');
  assert.equal(withoutTab(''), '');
});
