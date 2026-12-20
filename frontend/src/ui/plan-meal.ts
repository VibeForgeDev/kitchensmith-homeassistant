import { css, html, nothing } from 'lit';
import type { KsStore } from '../store';
import type { RecipeSummary } from '../types';
import { KsView } from './base';
import { baseStyles } from './styles';
import { define } from './define';
import { thumb } from './thumb';
import { pickRecipes } from '../logic/recipes';
import { isDate, localDate, shortDate, SLOT_ORDER } from '../logic/meals';
import { errorMessage } from '../logic/text';

const PAGE = 80;

export interface PlanResult {
  status: 'added' | 'already_planned';
  date: string;
  slot: string;
}

/**
 * Plan a meal (KitchenSmith 2.0.9): search the recipes, pick one, then the day and the meal, and Add puts it in that
 * meal beside whatever is planned there already. Drawn over the whole viewport, a centred box on a wide screen.
 */
export class KsPlanMeal extends KsView {
  static properties = {
    ...KsView.properties,
    date: { state: true },
    slot: { state: true },
    search: { state: true },
    picked: { state: true },
    limit: { state: true },
    loadError: { state: true },
    error: { state: true },
    busy: { state: true },
  };

  declare date: string;
  declare slot: string;
  declare search: string;
  declare picked: RecipeSummary | null;
  declare limit: number;
  declare loadError: string;
  declare error: string;
  declare busy: boolean;

  static styles = [
    baseStyles,
    css`
      :host {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10;
        background: rgba(0, 0, 0, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        animation: ks-fade 0.15s ease-out;
      }
      .box {
        background: var(--ks-surface);
        color: var(--ks-text);
        border-radius: 12px;
        width: 560px;
        max-width: 100%;
        height: 100%;
        max-height: 720px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
      }
      .box.short {
        height: auto;
      }
      header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 8px 8px 16px;
        border-bottom: 1px solid var(--ks-line);
      }
      h2 {
        flex: 1;
        margin: 0;
        font-size: 18px;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .search {
        flex: none;
        padding: 8px;
      }
      .search input {
        width: 100%;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 0 8px 12px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 56px;
        border: none;
        border-bottom: 1px solid var(--ks-line);
        border-radius: 0;
        background: transparent;
        text-align: left;
        padding: 6px 8px;
      }
      .row .text {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .row .name,
      .row .cat {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .row .cat {
        font-size: 13px;
        color: var(--ks-muted);
      }
      .more {
        width: 100%;
        margin-top: 8px;
      }
      .when {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .chosen {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 17px;
        font-weight: 600;
      }
      .chosen .thumb {
        width: 56px;
        height: 56px;
        border-radius: 8px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 13px;
        color: var(--ks-muted);
      }
      .slots {
        display: flex;
        gap: 8px;
      }
      .slots button {
        flex: 1;
      }
      .slots button[aria-pressed='true'] {
        background: var(--ks-accent);
        border-color: var(--ks-accent);
        color: #fff;
        font-weight: 600;
      }
      .actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        margin-top: 6px;
      }
      .error {
        color: var(--ks-danger);
        font-size: 14px;
      }
    `,
  ];

  constructor() {
    super();
    this.date = localDate();
    this.slot = 'Dinner';
    this.search = '';
    this.picked = null;
    this.limit = PAGE;
    this.loadError = '';
    this.error = '';
    this.busy = false;
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('keydown', this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.onKey);
  }

  protected storeReady(): void {
    this.load(false);
  }

  protected firstUpdated(): void {
    const input = this.renderRoot.querySelector('input[type=search]') as HTMLInputElement | null;
    if (input) input.focus();
  }

  private load(force: boolean): void {
    if (!this.store) return;
    this.store.loadRecipes(force).then(
      () => (this.loadError = ''),
      (err) => (this.loadError = errorMessage(err)),
    );
  }

  close(result?: PlanResult): void {
    this.dispatchEvent(new CustomEvent('close', { detail: result || null }));
    this.remove();
  }

  private pick(r: RecipeSummary): void {
    this.picked = r;
    this.error = '';
  }

  private async add(): Promise<void> {
    const store = this.store;
    const recipe = this.picked;
    if (!store || !recipe || this.busy) return;
    if (!isDate(this.date)) {
      this.error = 'Choose a day.';
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      const result = await store.write<PlanResult>('kitchensmith/meals/add', {
        date: this.date,
        slot: this.slot,
        recipe_id: recipe.id,
      });
      store.refreshMeals();
      if (result && result.status === 'already_planned') {
        this.error = recipe.name + ' is already planned for ' + this.slot.toLowerCase() + ' on ' + shortDate(this.date) + '.';
        return;
      }
      this.close(result);
    } catch (err) {
      this.error = errorMessage(err);
    } finally {
      this.busy = false;
    }
  }

  private onScroll(e: Event): void {
    const el = e.target as HTMLElement;
    if (el.scrollTop + el.clientHeight > el.scrollHeight - 400) this.limit += PAGE;
  }

  private renderSearch() {
    const list = this.store && this.store.recipes;
    const matches = list ? pickRecipes(list.recipes, this.search) : [];
    const shown = matches.slice(0, this.limit);
    return html`<header>
        <h2>Add to ${this.slot.toLowerCase()}, ${shortDate(this.date)}</h2>
        <button class="plain" aria-label="Close" @click=${() => this.close()}>&#x2715;</button>
      </header>
      <div class="search">
        <input
          type="search"
          placeholder="Search recipes..."
          aria-label="Search recipes"
          .value=${this.search}
          @input=${(e: Event) => {
            this.search = (e.target as HTMLInputElement).value;
            this.limit = PAGE;
          }}
        />
      </div>
      <div class="list" @scroll=${this.onScroll}>
        ${!list
          ? html`<div class="empty">
              ${this.loadError ? html`${this.loadError} <button @click=${() => this.load(true)}>Try again</button>` : 'Loading recipes...'}
            </div>`
          : shown.length
            ? shown.map(
                (r) => html`<button class="row" @click=${() => this.pick(r)}>
                  ${thumb(r.thumb)}
                  <span class="text">
                    <span class="name">${r.name}</span>
                    ${r.category || r.subcategory
                      ? html`<span class="cat">${[r.category, r.subcategory].filter((x) => x).join(' / ')}</span>`
                      : nothing}
                  </span>
                </button>`,
              )
            : html`<div class="empty">No recipes match.</div>`}
        ${matches.length > shown.length
          ? html`<button class="more" @click=${() => (this.limit += PAGE)}>Show more (${matches.length - shown.length})</button>`
          : nothing}
      </div>`;
  }

  private renderWhen(recipe: RecipeSummary) {
    return html`<header>
        <button class="plain" aria-label="Back to the recipes" @click=${() => (this.picked = null)}>&#x2190;</button>
        <h2>Add to the meal plan</h2>
        <button class="plain" aria-label="Close" @click=${() => this.close()}>&#x2715;</button>
      </header>
      <div class="when">
        <div class="chosen">${thumb(recipe.thumb)}<span>${recipe.name}</span></div>
        <label
          >Day
          <input
            type="date"
            .value=${this.date}
            @change=${(e: Event) => (this.date = (e.target as HTMLInputElement).value)}
          />
        </label>
        <div class="slots" role="group" aria-label="Meal">
          ${SLOT_ORDER.map(
            (s) => html`<button aria-pressed=${this.slot === s} @click=${() => (this.slot = s)}>${s}</button>`,
          )}
        </div>
        ${this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing}
        <div class="actions">
          <button @click=${() => (this.picked = null)}>Back</button>
          <button class="primary" ?disabled=${this.busy} @click=${() => this.add()}>
            ${this.busy ? 'Adding...' : 'Add to ' + this.slot.toLowerCase()}
          </button>
        </div>
      </div>`;
  }

  render() {
    return html`<div class="box ${this.picked ? 'short' : ''}" role="dialog" aria-modal="true" aria-label="Plan a meal" @click=${(e: Event) => e.stopPropagation()}>
      ${this.picked ? this.renderWhen(this.picked) : this.renderSearch()}
    </div>`;
  }
}

define('ks-plan-meal', KsPlanMeal);

/** Opens the picker over the page for [slot] on [date] (default today). */
export function openPlanMeal(store: KsStore, slot: string, date?: string): KsPlanMeal {
  const view = document.createElement('ks-plan-meal') as KsPlanMeal;
  view.store = store;
  view.slot = SLOT_ORDER.indexOf(slot) >= 0 ? slot : 'Dinner';
  if (date && isDate(date)) view.date = date;
  view.addEventListener('click', (e) => {
    if (e.target === view) view.close();
  });
  document.body.appendChild(view);
  return view;
}
