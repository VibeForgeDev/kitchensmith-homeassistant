import type { Day, Meals, Slot } from '../types';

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
