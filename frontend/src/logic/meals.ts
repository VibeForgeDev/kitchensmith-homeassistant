import type { Day, Meals, PlannedRecipe, Slot } from '../types';

export const SLOT_ORDER = ['Breakfast', 'Lunch', 'Dinner'];

function slotRank(slot: string): number {
  const i = SLOT_ORDER.indexOf(slot);
  return i < 0 ? SLOT_ORDER.length : i;
}

export function sortSlots(slots: Slot[]): Slot[] {
  return slots.slice().sort((a, b) => slotRank(a.slot) - slotRank(b.slot));
}

export type DayTone = 'past' | 'today' | 'future';

export function dayTone(day: Day, today: string): DayTone {
  if (day.date === today || day.is_today) return 'today';
  return day.date < today ? 'past' : 'future';
}

/** "Sat 20 Dec" from "2026-12-20", without the browser's time zone moving the date. */
export function shortDate(iso: string): string {
  const parts = iso.split('-').map((p) => parseInt(p, 10));
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return days[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + months[d.getUTCMonth()];
}

export interface MealsWindow {
  daysBack: number;
  daysAhead: number;
  /** Slots to show; empty means all. */
  slots: string[];
}

/** The days a card shows: [daysBack] before today to [daysAhead] after, each with only the chosen slots. */
export function windowDays(meals: Meals | null | undefined, w: MealsWindow): Day[] {
  if (!meals) return [];
  const today = meals.today;
  const todayIndex = meals.days.findIndex((d) => d.date === today);
  const days = todayIndex < 0 ? meals.days : meals.days.slice(Math.max(0, todayIndex - w.daysBack), todayIndex + w.daysAhead + 1);
  return days.map((d) => ({
    ...d,
    slots: sortSlots(d.slots.filter((s) => !w.slots.length || w.slots.indexOf(s.slot) >= 0)),
  }));
}

export function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : parseInt(String(value), 10);
  if (isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Today's local date as "YYYY-MM-DD". */
export function localDate(now: Date = new Date()): string {
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return now.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d;
}

export interface TodaySlot {
  slot: string;
  recipes: PlannedRecipe[];
}

/**
 * The compact today card's columns: Breakfast, Lunch and Dinner (or only the chosen ones), always all of them and in
 * that order, each with today's recipes or none.
 */
export function todaySlots(meals: Meals | null | undefined, slots: string[]): TodaySlot[] {
  const chosen = SLOT_ORDER.filter((s) => !slots.length || slots.indexOf(s) >= 0);
  const day = meals ? meals.days.find((d) => d.date === meals.today) : undefined;
  return chosen.map((s) => {
    const found = day ? day.slots.find((x) => x.slot === s) : undefined;
    return { slot: s, recipes: found ? found.recipes : [] };
  });
}

/** "YYYY-MM-DD" [days] after [iso] (or before, when negative), counted in whole calendar days. */
export function addDays(iso: string, days: number): string {
  const p = iso.split('-').map((x) => parseInt(x, 10));
  const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  return d.getUTCFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
}

/** Whether [text] is a real calendar date written "YYYY-MM-DD". */
export function isDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  return addDays(text, 0) === text;
}
