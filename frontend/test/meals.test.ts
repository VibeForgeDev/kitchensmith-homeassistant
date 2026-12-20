import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, clamp, dayTone, isDate, localDate, shortDate, sortSlots, todaySlots, windowDays } from '../src/logic/meals.ts';
import type { Day, Meals, PlannedRecipe, Slot } from '../src/types.ts';

function slot(name: string): Slot {
  return { slot: name, names: '', recipes: [] };
}

function day(date: string, slots: Slot[] = []): Day {
  return { date, weekday: '', is_today: false, slots };
}

const meals: Meals = {
  from: '2026-12-17',
  to: '2026-12-26',
  today: '2026-12-19',
  days: ['17', '18', '19', '20', '21', '22', '23', '24', '25', '26'].map((d) =>
    day('2026-12-' + d, [slot('Dinner'), slot('Snack'), slot('Breakfast')]),
  ),
};

test('slots come Breakfast, Lunch, Dinner, then any other', () => {
  assert.deepEqual(sortSlots([slot('Dinner'), slot('Snack'), slot('Lunch'), slot('Breakfast')]).map((s) => s.slot), ['Breakfast', 'Lunch', 'Dinner', 'Snack']);
});

test('days before today are past, after are future', () => {
  assert.equal(dayTone(day('2026-12-18'), '2026-12-19'), 'past');
  assert.equal(dayTone(day('2026-12-19'), '2026-12-19'), 'today');
  assert.equal(dayTone(day('2026-12-20'), '2026-12-19'), 'future');
});

test('a card window takes days around today and only the chosen slots', () => {
  const w = windowDays(meals, { daysBack: 1, daysAhead: 2, slots: ['Dinner'] });
  assert.deepEqual(w.map((d) => d.date), ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21']);
  assert.deepEqual(w[0].slots.map((s) => s.slot), ['Dinner']);
  assert.equal(windowDays(meals, { daysBack: 0, daysAhead: 0, slots: [] }).length, 1);
  assert.equal(windowDays(meals, { daysBack: 2, daysAhead: 7, slots: [] }).length, 10);
  assert.deepEqual(windowDays(null, { daysBack: 2, daysAhead: 7, slots: [] }), []);
});

test('dates read like "Sat 19 Dec" in any time zone', () => {
  assert.equal(shortDate('2026-12-19'), 'Sat 19 Dec');
  assert.equal(shortDate('2027-01-01'), 'Fri 1 Jan');
});

test('numbers from a card config are clamped', () => {
  assert.equal(clamp('5', 0, 2, 2), 2);
  assert.equal(clamp(undefined, 0, 7, 7), 7);
  assert.equal(clamp(-1, 0, 7, 7), 0);
});

test('the local date pads month and day', () => {
  assert.equal(localDate(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});

function planned(id: number, name: string): PlannedRecipe {
  return { id, name, meal_id: id, planned_servings: null } as unknown as PlannedRecipe;
}

test("the compact today card always has Breakfast, Lunch and Dinner, empty when nothing is planned", () => {
  const m: Meals = {
    from: '2026-12-18',
    to: '2026-12-20',
    today: '2026-12-19',
    days: [
      day('2026-12-18', [{ slot: 'Lunch', names: '', recipes: [planned(9, 'Yesterday')] }]),
      day('2026-12-19', [
        { slot: 'Dinner', names: '', recipes: [planned(1, 'Roast Chicken'), planned(2, 'Green Beans')] },
        { slot: 'Breakfast', names: '', recipes: [planned(3, 'Pancakes')] },
        { slot: 'Snack', names: '', recipes: [planned(4, 'Popcorn')] },
      ]),
    ],
  };
  const all = todaySlots(m, []);
  assert.deepEqual(all.map((s) => s.slot), ['Breakfast', 'Lunch', 'Dinner']);
  assert.deepEqual(all.map((s) => s.recipes.map((r) => r.name)), [['Pancakes'], [], ['Roast Chicken', 'Green Beans']]);
  assert.deepEqual(todaySlots(m, ['Dinner', 'Lunch']).map((s) => s.slot), ['Lunch', 'Dinner']);
  assert.deepEqual(todaySlots({ ...m, today: '2026-12-25' }, []).map((s) => s.recipes.length), [0, 0, 0]);
  assert.deepEqual(todaySlots(null, []).map((s) => s.recipes.length), [0, 0, 0]);
});

test('days are counted on the calendar, and only real dates are dates', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2026-12-20', 0), '2026-12-20');
  assert.ok(isDate('2028-02-29'));
  assert.ok(!isDate('2026-02-29'));
  assert.ok(!isDate('2026-2-3'));
  assert.ok(!isDate(''));
});
