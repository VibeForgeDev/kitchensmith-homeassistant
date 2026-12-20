import type { Ingredient } from '../types';

export interface IngredientSection {
  /** The sub-recipe's heading ("For the gravy"), or null for the ingredients before any heading. */
  title: string | null;
  items: Ingredient[];
}

/** Consecutive ingredients with the same section belong under one heading. */
export function sections(ingredients: Ingredient[]): IngredientSection[] {
  const out: IngredientSection[] = [];
  for (const i of ingredients) {
    const title = i.section && i.section.trim() ? i.section.trim() : null;
    const last = out[out.length - 1];
    if (last && last.title === title) last.items.push(i);
    else out.push({ title, items: [i] });
  }
  return out;
}

/** The servings stepper's next value: whole numbers, at least 1. Null when the servings can't be stepped. */
export function stepServings(current: string | null, delta: number): string | null {
  const n = parseFloat((current || '').trim());
  if (isNaN(n)) return delta > 0 ? '1' : null;
  const next = Math.round(n) + delta;
  if (next < 1) return null;
  return String(next);
}

const FULL = '\u2605';
const EMPTY = '\u2606';

export function stars(rating: number | null): string {
  if (!rating || rating < 1) return '';
  const r = Math.min(5, Math.round(rating));
  let s = '';
  for (let i = 0; i < 5; i++) s += i < r ? FULL : EMPTY;
  return s;
}
