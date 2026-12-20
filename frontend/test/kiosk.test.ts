import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isKiosk, sidebarChange } from '../src/logic/kiosk.ts';
import { errorMessage, isUnavailable, NOT_ANSWERING_WRITE, NOT_SET_UP } from '../src/logic/text.ts';

test('kiosk is ?kiosk in the address, unless it says 0 or false', () => {
  assert.ok(isKiosk('?kiosk'));
  assert.ok(isKiosk('?a=1&kiosk=1'));
  assert.ok(isKiosk('?KIOSK'));
  assert.ok(!isKiosk(''));
  assert.ok(!isKiosk('?kiosk=false'));
  assert.ok(!isKiosk('?kiosk=0'));
  assert.ok(!isKiosk('?kiosks'));
});

test('refusals become sentences', () => {
  assert.equal(errorMessage({ code: 'unavailable', message: 'x' }), NOT_ANSWERING_WRITE);
  assert.equal(errorMessage({ code: 'not_loaded' }), NOT_SET_UP);
  assert.equal(errorMessage({ code: 'bad_request', message: "The name can't be blank." }), "The name can't be blank.");
  assert.ok(errorMessage(undefined).length > 0);
  assert.ok(isUnavailable({ code: 'unavailable' }));
  assert.ok(!isUnavailable(new Error('x')));
});

test('kiosk hides the sidebar, and the next visit without it gives the sidebar back once', () => {
  assert.deepEqual(sidebarChange(true, false), { dock: 'always_hidden', hidByKiosk: true });
  assert.deepEqual(sidebarChange(false, true), { dock: 'docked', hidByKiosk: false });
  assert.deepEqual(sidebarChange(false, false), { dock: null, hidByKiosk: false });
});
