import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import type { Hass } from '../types';
import { storeFor, type KsStore } from '../store';
import { baseStyles } from './styles';
import { define } from './define';
import { clamp, SLOT_ORDER, todaySlots } from '../logic/meals';
import { openRecipe } from './recipe-view';
import { openPlanMeal } from './plan-meal';
import { thumb } from './thumb';
import type { PlannedRecipe } from '../types';
import { isPantryShow } from '../logic/pantry';
import { NO_DATA_YET, NOT_ANSWERING } from '../logic/text';
import './meals-view';
import './recipes-view';
import './shopping-view';
import './pantry-view';

/** A card's configuration as Home Assistant hands it over (spec 3.2). */
export interface CardConfig {
  type: string;
  entry_id?: string;
  title?: string;
  days_back?: number;
  days_ahead?: number;
  slots?: string[];
  photos?: string;
  category?: string;
  show_checked?: boolean;
  compact?: boolean;
  show?: string;
}

const cardStyles = css`
  ha-card {
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .card-title {
    font-size: 18px;
    font-weight: 600;
    padding: 12px 16px 4px;
  }
`;

/** What every KitchenSmith card shares: the store, the title, the "isn't answering" bar. */
abstract class KsCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
  };

  declare hass: Hass | undefined;
  declare config: CardConfig;
  protected store: KsStore | undefined;
  private unlisten: (() => void) | null = null;

  static styles = [baseStyles, cardStyles];

  constructor() {
    super();
    this.config = { type: '' };
  }

  setConfig(config: CardConfig): void {
    if (!config) throw new Error('Invalid configuration');
    this.config = { ...config };
  }

  getCardSize(): number {
    return 6;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.attach();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.unlisten) this.unlisten();
    this.unlisten = null;
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('hass') || changed.has('config')) this.attach();
    const themes = this.hass && this.hass.themes;
    this.toggleAttribute('dark', !!(themes && themes.darkMode));
  }

  private attach(): void {
    if (!this.hass || !this.isConnected) return;
    const store = storeFor(this.hass, this.config.entry_id);
    if (store === this.store && this.unlisten) return;
    if (this.unlisten) this.unlisten();
    this.store = store;
    this.unlisten = store.listen(() => this.requestUpdate());
  }

  protected abstract body(store: KsStore): TemplateResult;

  protected defaultTitle(): string {
    return '';
  }

  render() {
    const title = this.config.title !== undefined ? this.config.title : this.defaultTitle();
    const store = this.store;
    return html`<ha-card>
      ${title ? html`<div class="card-title">${title}</div>` : nothing}
      ${store && !store.connected ? html`<div class="bar" role="status">${NOT_ANSWERING}</div>` : nothing}
      ${store ? this.body(store) : html`<div class="empty">Loading...</div>`}
    </ha-card>`;
  }
}

function slotsOf(config: CardConfig): string[] {
  return Array.isArray(config.slots) ? config.slots.filter((s) => typeof s === 'string') : [];
}

export class KsMealsCard extends KsCard {
  static getStubConfig(): CardConfig {
    return { type: 'custom:kitchensmith-meals-card', days_back: 2, days_ahead: 7 };
  }
  static getConfigElement(): HTMLElement {
    return document.createElement('kitchensmith-meals-card-editor');
  }
  protected defaultTitle(): string {
    return 'Meals';
  }
  getCardSize(): number {
    return 8;
  }
  protected body(store: KsStore) {
    const c = this.config;
    return html`<ks-meals-view
      .store=${store}
      .daysBack=${clamp(c.days_back, 0, 2, 2)}
      .daysAhead=${clamp(c.days_ahead, 0, 7, 7)}
      .slots=${slotsOf(c)}
      .photos=${c.photos === 'today' || c.photos === 'none' ? c.photos : 'all'}
    ></ks-meals-view>`;
  }
}

export class KsTodayCard extends KsCard {
  static getStubConfig(): CardConfig {
    return { type: 'custom:kitchensmith-today-card' };
  }
  static getConfigElement(): HTMLElement {
    return document.createElement('kitchensmith-today-card-editor');
  }
  protected defaultTitle(): string {
    return 'Today';
  }
  getCardSize(): number {
    return 4;
  }
  protected body(store: KsStore) {
    return html`<ks-meals-view .store=${store} .todayOnly=${true} .photos=${'all'} .slots=${slotsOf(this.config)}></ks-meals-view>`;
  }
}

/**
 * Today's Breakfast, Lunch and Dinner side by side, small enough to sit among other cards: a recipe opens full screen
 * at the meal's servings, and an empty meal's + searches the recipes and plans one there (KitchenSmith 2.0.9).
 */
export class KsTodayCompactCard extends KsCard {
  static styles = [
    ...KsCard.styles,
    css`
      .cols {
        display: grid;
        grid-template-columns: repeat(var(--ks-cols, 3), minmax(0, 1fr));
        gap: 8px;
        padding: 6px 12px 12px;
      }
      .col {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .slot-name {
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 2px 0 4px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        min-height: 28px;
      }
      .slot-name .more {
        min-width: 32px;
        min-height: 28px;
        height: 28px;
        padding: 0;
        border: none;
        background: transparent;
        color: var(--ks-muted);
        font-size: 20px;
        line-height: 1;
      }
      .Breakfast {
        color: var(--ks-breakfast);
      }
      .Lunch {
        color: var(--ks-lunch);
      }
      .Dinner {
        color: var(--ks-dinner);
      }
      .recipe {
        border: none;
        background: transparent;
        padding: 3px 0;
        min-height: 42px;
        display: flex;
        align-items: center;
        gap: 8px;
        text-align: left;
        font-size: 15px;
        color: var(--ks-text);
        line-height: 1.25;
      }
      .recipe .thumb {
        width: 36px;
        height: 36px;
      }
      .recipe .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .add {
        width: 44px;
        height: 36px;
        border: 1px dashed var(--ks-line);
        border-radius: 8px;
        background: transparent;
        color: var(--ks-muted);
        font-size: 22px;
        line-height: 1;
        padding: 0;
      }
    `,
  ];

  static getStubConfig(): CardConfig {
    return { type: 'custom:kitchensmith-today-compact-card' };
  }
  static getConfigElement(): HTMLElement {
    return document.createElement('kitchensmith-today-compact-card-editor');
  }
  protected defaultTitle(): string {
    return 'Today';
  }
  getCardSize(): number {
    return 2;
  }
  getGridOptions(): { columns: number; min_columns: number } {
    return { columns: 6, min_columns: 4 };
  }

  private open(r: PlannedRecipe): void {
    if (this.store) openRecipe(this.store, r.id, r.planned_servings);
  }

  private plan(slot: string): void {
    if (this.store) openPlanMeal(this.store, slot, this.store.meals ? this.store.meals.today : undefined);
  }

  protected body(store: KsStore) {
    if (!store.meals) return html`<div class="empty">${store.connected ? 'Loading meals...' : NO_DATA_YET}</div>`;
    const cols = todaySlots(store.meals, slotsOf(this.config));
    return html`<div class="cols" style="--ks-cols:${cols.length}">
      ${cols.map(
        (c) => html`<div class="col">
          <div class="slot-name ${c.slot}">
            <span>${c.slot}</span>
            ${c.recipes.length
              ? html`<button class="more" aria-label=${'Plan another recipe for ' + c.slot.toLowerCase()} @click=${() => this.plan(c.slot)}>+</button>`
              : nothing}
          </div>
          ${c.recipes.length
            ? c.recipes.map(
                (r) =>
                  html`<button class="recipe" title=${r.name} @click=${() => this.open(r)}>
                    ${thumb(r.has_photo ? r.thumb : undefined)}<span class="name">${r.name}</span>
                  </button>`,
              )
            : html`<button class="add" aria-label=${'Plan a recipe for ' + c.slot.toLowerCase()} @click=${() => this.plan(c.slot)}>+</button>`}
        </div>`,
      )}
    </div>`;
  }
}

export class KsRecipesCard extends KsCard {
  static getStubConfig(): CardConfig {
    return { type: 'custom:kitchensmith-recipes-card' };
  }
  static getConfigElement(): HTMLElement {
    return document.createElement('kitchensmith-recipes-card-editor');
  }
  protected defaultTitle(): string {
    return 'Recipes';
  }
  protected body(store: KsStore) {
    return html`<ks-recipes-view .store=${store} .category=${this.config.category || null}></ks-recipes-view>`;
  }
}

export class KsShoppingCard extends KsCard {
  static getStubConfig(): CardConfig {
    return { type: 'custom:kitchensmith-shopping-card', show_checked: true, compact: false };
  }
  static getConfigElement(): HTMLElement {
    return document.createElement('kitchensmith-shopping-card-editor');
  }
  protected defaultTitle(): string {
    return 'Shopping list';
  }
  protected body(store: KsStore) {
    return html`<ks-shopping-view
      .store=${store}
      .showChecked=${this.config.show_checked !== false}
      .compact=${this.config.compact === true}
    ></ks-shopping-view>`;
  }
}

export class KsPantryCard extends KsCard {
  static getStubConfig(): CardConfig {
    return { type: 'custom:kitchensmith-pantry-card', show: 'all' };
  }
  static getConfigElement(): HTMLElement {
    return document.createElement('kitchensmith-pantry-card-editor');
  }
  protected defaultTitle(): string {
    return 'Pantry';
  }
  protected body(store: KsStore) {
    return html`<ks-pantry-view .store=${store} .show=${isPantryShow(this.config.show) ? this.config.show : 'all'}></ks-pantry-view>`;
  }
}

// The visual editors (Home Assistant's card picker): plain inputs that fire `config-changed`.

type Field =
  | { key: keyof CardConfig; label: string; kind: 'text' }
  | { key: keyof CardConfig; label: string; kind: 'number'; min: number; max: number; fallback: number }
  | { key: keyof CardConfig; label: string; kind: 'bool'; fallback: boolean }
  | { key: keyof CardConfig; label: string; kind: 'select'; options: Array<[string, string]>; fallback: string }
  | { key: keyof CardConfig; label: string; kind: 'slots' };

class KsCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, config: { state: true } };
  declare hass: Hass | undefined;
  declare config: CardConfig;
  protected fields: Field[] = [];

  static styles = [
    baseStyles,
    css`
      .ed {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 13px;
        color: var(--ks-muted);
      }
      label.check {
        flex-direction: row;
        align-items: center;
        gap: 10px;
        font-size: 15px;
        color: var(--ks-text);
      }
      .slots {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
      }
    `,
  ];

  constructor() {
    super();
    this.config = { type: '' };
  }

  setConfig(config: CardConfig): void {
    this.config = { ...config };
  }

  private change(key: keyof CardConfig, value: unknown): void {
    const next: Record<string, unknown> = { ...this.config };
    if (value === '' || value === undefined || (Array.isArray(value) && !value.length)) delete next[key];
    else next[key] = value;
    this.config = next as unknown as CardConfig;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: next }, bubbles: true, composed: true }));
  }

  private renderField(f: Field) {
    const c = this.config as unknown as Record<string, unknown>;
    switch (f.kind) {
      case 'text':
        return html`<label>${f.label}
          <input .value=${String(c[f.key] === undefined ? '' : c[f.key])} @change=${(e: Event) => this.change(f.key, (e.target as HTMLInputElement).value.trim())} />
        </label>`;
      case 'number':
        return html`<label>${f.label}
          <input type="number" min=${f.min} max=${f.max} .value=${String(clamp(c[f.key], f.min, f.max, f.fallback))}
            @change=${(e: Event) => this.change(f.key, clamp((e.target as HTMLInputElement).value, f.min, f.max, f.fallback))} />
        </label>`;
      case 'bool':
        return html`<label class="check">
          <input type="checkbox" .checked=${c[f.key] === undefined ? f.fallback : c[f.key] === true}
            @change=${(e: Event) => this.change(f.key, (e.target as HTMLInputElement).checked)} />
          ${f.label}
        </label>`;
      case 'select':
        return html`<label>${f.label}
          <select @change=${(e: Event) => this.change(f.key, (e.target as HTMLSelectElement).value)}>
            ${f.options.map(([v, l]) => html`<option value=${v} ?selected=${(c[f.key] || f.fallback) === v}>${l}</option>`)}
          </select>
        </label>`;
      default: {
        const chosen = slotsOf(this.config);
        return html`<div>
          <div class="muted" style="font-size:13px">${f.label} (none ticked shows all)</div>
          <div class="slots">
            ${SLOT_ORDER.map(
              (s) => html`<label class="check">
                <input type="checkbox" .checked=${chosen.indexOf(s) >= 0}
                  @change=${(e: Event) => {
                    const on = (e.target as HTMLInputElement).checked;
                    const next = SLOT_ORDER.filter((x) => (x === s ? on : chosen.indexOf(x) >= 0));
                    this.change(f.key, next);
                  }} />
                ${s}
              </label>`,
            )}
          </div>
        </div>`;
      }
    }
  }

  render() {
    return html`<div class="ed">
      ${this.renderField({ key: 'title', label: 'Title (blank for the default)', kind: 'text' })}
      ${this.fields.map((f) => this.renderField(f))}
    </div>`;
  }
}

class KsMealsCardEditor extends KsCardEditor {
  protected fields: Field[] = [
    { key: 'days_back', label: 'Days before today (0-2)', kind: 'number', min: 0, max: 2, fallback: 2 },
    { key: 'days_ahead', label: 'Days after today (0-7)', kind: 'number', min: 0, max: 7, fallback: 7 },
    { key: 'slots', label: 'Meals', kind: 'slots' },
    {
      key: 'photos',
      label: 'Photos',
      kind: 'select',
      options: [
        ['all', 'Every day'],
        ['today', "Today's only"],
        ['none', 'None'],
      ],
      fallback: 'all',
    },
  ];
}

class KsTodayCardEditor extends KsCardEditor {
  protected fields: Field[] = [{ key: 'slots', label: 'Meals', kind: 'slots' }];
}

class KsTodayCompactCardEditor extends KsCardEditor {
  protected fields: Field[] = [{ key: 'slots', label: 'Meals', kind: 'slots' }];
}

class KsRecipesCardEditor extends KsCardEditor {
  protected fields: Field[] = [{ key: 'category', label: 'Start with this category (blank for all)', kind: 'text' }];
}

class KsShoppingCardEditor extends KsCardEditor {
  protected fields: Field[] = [
    { key: 'show_checked', label: 'Show checked-off rows', kind: 'bool', fallback: true },
    { key: 'compact', label: 'Compact (no "From")', kind: 'bool', fallback: false },
  ];
}

class KsPantryCardEditor extends KsCardEditor {
  protected fields: Field[] = [
    {
      key: 'show',
      label: 'Show',
      kind: 'select',
      options: [
        ['all', 'All'],
        ['on_hand', 'On hand'],
        ['out', 'Out'],
      ],
      fallback: 'all',
    },
  ];
}

export const CARDS: Array<{ type: string; name: string; description: string; card: CustomElementConstructor; editor: CustomElementConstructor }> = [
  { type: 'kitchensmith-meals-card', name: 'KitchenSmith meals', description: 'Planned meals, 2 days back to 7 ahead; a tap opens the recipe.', card: KsMealsCard, editor: KsMealsCardEditor },
  { type: 'kitchensmith-today-card', name: 'KitchenSmith today', description: "Today's meals, large, with photos.", card: KsTodayCard, editor: KsTodayCardEditor },
  { type: 'kitchensmith-today-compact-card', name: 'KitchenSmith today (compact)', description: "Today's breakfast, lunch and dinner in one small card, with small photos; a tap opens the recipe, + plans a meal.", card: KsTodayCompactCard, editor: KsTodayCompactCardEditor },
  { type: 'kitchensmith-recipes-card', name: 'KitchenSmith recipes', description: 'Browse the recipe library by category.', card: KsRecipesCard, editor: KsRecipesCardEditor },
  { type: 'kitchensmith-shopping-card', name: 'KitchenSmith shopping list', description: 'The shopping list, with add, check, edit and more.', card: KsShoppingCard, editor: KsShoppingCardEditor },
  { type: 'kitchensmith-pantry-card', name: 'KitchenSmith pantry', description: 'The pantry: on hand, out, add and edit.', card: KsPantryCard, editor: KsPantryCardEditor },
];

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview: boolean;
  documentationURL?: string;
}

export function registerCards(): void {
  for (const c of CARDS) {
    define(c.type, c.card);
    define(c.type + '-editor', c.editor);
  }
  const w = window as unknown as { customCards?: CustomCardEntry[] };
  w.customCards = w.customCards || [];
  for (const c of CARDS) {
    if (!w.customCards.some((e) => e.type === c.type)) {
      w.customCards.push({
        type: c.type,
        name: c.name,
        description: c.description,
        preview: false,
        documentationURL: 'https://github.com/VibeForgeDev/kitchensmith-homeassistant',
      });
    }
  }
}
