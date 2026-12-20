import type { ShoppingItem } from '../types';
import { ALREADY_IN_KITCHEN, OTHER_AISLE } from './text';

/** Names with numbers in them sort as people expect (2 before 10), case ignored. */
const NATURAL: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

export interface ShoppingGroup {
  title: string;
  pantry: boolean;
  items: ShoppingItem[];
}

export interface ShoppingGroups {
  /** "Need to buy": by aisle, in the order the aisles first appear (the app's order). */
  toBuy: ShoppingGroup[];
  /** "Already in my kitchen", shown last; null when there is none. */
  inKitchen: ShoppingGroup | null;
}

export function groupShopping(items: ShoppingItem[], showChecked = true): ShoppingGroups {
  const byAisle = new Map<string, ShoppingItem[]>();
  const kitchen: ShoppingItem[] = [];
  for (const item of items) {
    if (!showChecked && item.checked) continue;
    if (item.in_pantry) {
      kitchen.push(item);
      continue;
    }
    const aisle = item.aisle && item.aisle.trim() ? item.aisle.trim() : OTHER_AISLE;
    let list = byAisle.get(aisle);
    if (!list) {
      list = [];
      byAisle.set(aisle, list);
    }
    list.push(item);
  }
  const toBuy: ShoppingGroup[] = [];
  byAisle.forEach((list, title) => toBuy.push({ title, pantry: false, items: list }));
  return {
    toBuy,
    inKitchen: kitchen.length ? { title: ALREADY_IN_KITCHEN, pantry: true, items: kitchen } : null,
  };
}

/** Rows still to buy: unchecked and not already in the kitchen. */
export function countToBuy(items: ShoppingItem[]): number {
  return items.filter((i) => !i.checked && !i.in_pantry).length;
}

/** Every aisle named in the lists, A to Z, for the edit forms' suggestions. */
export function knownAisles(...lists: Array<Array<{ aisle: string | null }>>): string[] {
  const set = new Set<string>();
  for (const list of lists) for (const i of list) if (i.aisle && i.aisle.trim()) set.add(i.aisle.trim());
  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, NATURAL));
}

/** A field as the PC wants it: trimmed text, or null for blank. */
export function blankToNull(value: string | null | undefined): string | null {
  const v = (value || '').trim();
  return v ? v : null;
}
