import type { RecipeSummary } from '../types';
import { UNCATEGORIZED } from './text';

/** Names with numbers in them sort as people expect (2 before 10), case ignored. */
const NATURAL: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

export function categoryOf(r: { category: string | null }): string {
  return r.category && r.category.trim() ? r.category.trim() : UNCATEGORIZED;
}

/** Categories A to Z, Uncategorized last (as the PC sends them; recomputed when it doesn't). */
export function sortCategories(categories: string[]): string[] {
  const unique = Array.from(new Set(categories));
  return unique.sort((a, b) => {
    if (a === UNCATEGORIZED) return 1;
    if (b === UNCATEGORIZED) return -1;
    return a.localeCompare(b, undefined, NATURAL);
  });
}

export function categoriesOf(recipes: RecipeSummary[]): string[] {
  return sortCategories(recipes.map(categoryOf));
}

export interface RecipeRow {
  kind: 'heading' | 'recipe';
  /** The category heading, or the recipe's "Subcategory / Name" label. */
  label: string;
  recipe?: RecipeSummary;
}

/** The list as drawn: category headings, then recipes by subcategory and name; filtered by category and search. */
export function recipeRows(recipes: RecipeSummary[], category: string | null, search: string): RecipeRow[] {
  const q = search.trim().toLowerCase();
  const shown = recipes.filter(
    (r) => (!category || categoryOf(r) === category) && (!q || r.name.toLowerCase().indexOf(q) >= 0),
  );
  const byCategory = new Map<string, RecipeSummary[]>();
  for (const r of shown) {
    const c = categoryOf(r);
    let list = byCategory.get(c);
    if (!list) {
      list = [];
      byCategory.set(c, list);
    }
    list.push(r);
  }
  const rows: RecipeRow[] = [];
  for (const c of sortCategories(Array.from(byCategory.keys()))) {
    rows.push({ kind: 'heading', label: c });
    const list = byCategory.get(c)!.slice().sort((a, b) => {
      const sa = (a.subcategory || '').toLowerCase();
      const sb = (b.subcategory || '').toLowerCase();
      if (sa !== sb) {
        if (!sa) return 1;
        if (!sb) return -1;
        return sa.localeCompare(sb, undefined, NATURAL);
      }
      return a.name.localeCompare(b.name, undefined, NATURAL);
    });
    for (const r of list) {
      rows.push({ kind: 'recipe', label: r.subcategory ? r.subcategory + ' / ' + r.name : r.name, recipe: r });
    }
  }
  return rows;
}

/**
 * The plan-a-meal picker's matches: every word typed found in the recipe's name, category or subcategory, names that
 * start with what was typed first, then A to Z.
 */
export function pickRecipes(recipes: RecipeSummary[], search: string): RecipeSummary[] {
  const q = search.trim().toLowerCase();
  const words = q.split(/\s+/).filter((w) => w);
  const hay = (r: RecipeSummary) => [r.name, r.category || '', r.subcategory || ''].join(' ').toLowerCase();
  const shown = words.length ? recipes.filter((r) => words.every((w) => hay(r).indexOf(w) >= 0)) : recipes.slice();
  const starts = (r: RecipeSummary) => (q && r.name.toLowerCase().indexOf(q) === 0 ? 0 : 1);
  return shown.sort((a, b) => starts(a) - starts(b) || a.name.localeCompare(b.name, undefined, NATURAL));
}
