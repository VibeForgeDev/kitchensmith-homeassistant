import type { PantryItem } from '../types';
import { OTHER_AISLE } from './text';

/** Names with numbers in them sort as people expect (2 before 10), case ignored. */
const NATURAL: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

export type PantryShow = 'on_hand' | 'out' | 'all';

export interface PantryGroup {
  title: string;
  items: PantryItem[];
}

export function filterPantry(items: PantryItem[], show: PantryShow, search = ''): PantryItem[] {
  const q = search.trim().toLowerCase();
  return items.filter((i) => {
    if (show === 'on_hand' && !i.on_hand) return false;
    if (show === 'out' && i.on_hand) return false;
    return !q || i.name.toLowerCase().indexOf(q) >= 0;
  });
}

/** By aisle A to Z ("Other" last), names A to Z within each. */
export function groupPantry(items: PantryItem[]): PantryGroup[] {
  const map = new Map<string, PantryItem[]>();
  for (const i of items) {
    const aisle = i.aisle && i.aisle.trim() ? i.aisle.trim() : OTHER_AISLE;
    let list = map.get(aisle);
    if (!list) {
      list = [];
      map.set(aisle, list);
    }
    list.push(i);
  }
  const titles = Array.from(map.keys()).sort((a, b) => {
    if (a === OTHER_AISLE) return 1;
    if (b === OTHER_AISLE) return -1;
    return a.localeCompare(b, undefined, NATURAL);
  });
  return titles.map((title) => ({
    title,
    items: map.get(title)!.slice().sort((a, b) => a.name.localeCompare(b.name, undefined, NATURAL)),
  }));
}

export function isPantryShow(value: unknown): value is PantryShow {
  return value === 'on_hand' || value === 'out' || value === 'all';
}

/** "YYYY-MM-DD", blank (null) or not a date (undefined). */
export function parseAddedOn(text: string): string | null | undefined {
  const t = text.trim();
  if (!t) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return undefined;
  const d = new Date(t + 'T00:00:00Z');
  if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== t) return undefined;
  return t;
}
