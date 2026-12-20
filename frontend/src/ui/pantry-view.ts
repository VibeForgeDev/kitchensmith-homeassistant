import { css, html, nothing } from 'lit';
import type { PantryItem } from '../types';
import { KsView } from './base';
import { baseStyles } from './styles';
import { formStyles } from './modal';
import { define } from './define';
import { renderConfirm, type Confirmation } from './confirm';
import { filterPantry, groupPantry, parseAddedOn, type PantryShow } from '../logic/pantry';
import { blankToNull, knownAisles } from '../logic/shopping';
import { NO_DATA_YET } from '../logic/text';

interface Edit {
  item: PantryItem;
  aisle: string;
  addedOn: string;
  exactMatch: boolean;
  error: string;
}

/** The pantry with every action in spec 3.1's table: add, mark out or put back, edit, remove. */
export class KsPantryView extends KsView {
  static properties = {
    ...KsView.properties,
    show: { attribute: false },
    fill: { type: Boolean, reflect: true },
    search: { state: true },
    edit: { state: true },
    confirm: { state: true },
  };

  declare show: PantryShow;
  declare fill: boolean;
  declare search: string;
  declare edit: Edit | null;
  declare confirm: Confirmation | null;

  static styles = [
    baseStyles,
    formStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      :host([fill]) {
        height: 100%;
      }
      .top {
        flex: none;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        border-bottom: 1px solid var(--ks-line);
      }
      form.add,
      .filters {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      form.add .name {
        flex: 3 1 180px;
      }
      form.add .aisle {
        flex: 2 1 120px;
        width: 140px;
      }
      .filters input {
        flex: 1 1 160px;
      }
      .seg {
        display: flex;
      }
      .seg button {
        border-radius: 0;
        margin-left: -1px;
        font-size: 14px;
      }
      .seg button:first-child {
        border-radius: 8px 0 0 8px;
        margin-left: 0;
      }
      .seg button:last-child {
        border-radius: 0 8px 8px 0;
      }
      .seg button[aria-pressed='true'] {
        background: var(--ks-accent);
        border-color: var(--ks-accent);
        color: #fff;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 8px;
      }
      :host(:not([fill])) .list {
        max-height: 520px;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 4px 0 12px;
        border-bottom: 1px solid var(--ks-line);
        min-height: 44px;
      }
      .name {
        flex: 1;
        min-width: 0;
        font-size: 16px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .state {
        flex: none;
        font-size: 13px;
        color: var(--ks-muted);
        text-align: right;
      }
      .out .name {
        color: var(--ks-muted);
      }
      .out-mark {
        color: var(--ks-danger);
        font-weight: 700;
      }
      .item button {
        flex: none;
        font-size: 14px;
      }
    `,
  ];

  constructor() {
    super();
    this.show = 'all';
    this.fill = false;
    this.search = '';
    this.edit = null;
    this.confirm = null;
  }

  private add(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const field = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value;
    const name = field('name').trim();
    const store = this.store;
    if (!name || !store) return;
    const fields: Record<string, unknown> = { name };
    const aisle = blankToNull(field('aisle'));
    if (aisle) fields.aisle = aisle;
    this.act(async () => {
      const r = await store.write<{ status: string }>('kitchensmith/pantry/add', fields);
      form.reset();
      this.flash(r.status === 'already_there' ? name + ' is already in the pantry.' : name + ' is in the pantry.');
    });
  }

  private setOnHand(item: PantryItem, onHand: boolean): void {
    const store = this.store;
    if (store) this.act(() => store.write('kitchensmith/pantry/update', { item_id: item.id, on_hand: onHand }));
  }

  private openEdit(item: PantryItem): void {
    this.edit = { item, aisle: item.aisle || '', addedOn: item.added_on || '', exactMatch: item.exact_match, error: '' };
  }

  private async save(): Promise<void> {
    const e = this.edit;
    const store = this.store;
    if (!e || !store) return;
    const added = parseAddedOn(e.addedOn);
    if (added === undefined) {
      this.edit = { ...e, error: 'The date must be YYYY-MM-DD, or blank.' };
      return;
    }
    const fields: Record<string, unknown> = { item_id: e.item.id };
    if (blankToNull(e.aisle) !== blankToNull(e.item.aisle)) fields.aisle = blankToNull(e.aisle);
    if (added !== e.item.added_on) fields.added_on = added;
    if (e.exactMatch !== e.item.exact_match) fields.exact_match = e.exactMatch;
    if (Object.keys(fields).length === 1) {
      this.edit = null;
      return;
    }
    if (await this.act(() => store.write('kitchensmith/pantry/update', fields))) this.edit = null;
  }

  private askRemove(item: PantryItem): void {
    const store = this.store;
    if (!store) return;
    this.edit = null;
    this.confirm = {
      heading: 'Remove ' + item.name + '?',
      text: 'It comes out of the pantry on every device.',
      action: 'Remove',
      run: () => this.act(() => store.write('kitchensmith/pantry/remove', { item_id: item.id })),
    };
  }

  render() {
    const store = this.store;
    const pantry = store && store.pantry;
    const aisles = knownAisles(pantry ? pantry.items : [], store && store.shopping ? store.shopping.items : []);
    const shows: Array<[PantryShow, string]> = [
      ['on_hand', 'On hand'],
      ['out', 'Out'],
      ['all', 'All'],
    ];
    return html`
      <div class="top">
        <form class="add" @submit=${this.add}>
          <input class="name" name="name" placeholder="Add to pantry" aria-label="Pantry item name" autocomplete="off" maxlength="200" />
          <input class="aisle" name="aisle" placeholder="Aisle" aria-label="Aisle" list="ks-pantry-aisles" autocomplete="off" maxlength="100" />
          <button class="primary" type="submit">Add</button>
        </form>
        <div class="filters">
          <input
            type="search"
            placeholder="Search pantry..."
            aria-label="Search pantry"
            .value=${this.search}
            @input=${(e: Event) => (this.search = (e.target as HTMLInputElement).value)}
          />
          <div class="seg" role="group" aria-label="Show">
            ${shows.map(
              ([v, label]) => html`<button aria-pressed=${this.show === v} @click=${() => (this.show = v)}>${label}</button>`,
            )}
          </div>
        </div>
      </div>
      <datalist id="ks-pantry-aisles">${aisles.map((a) => html`<option value=${a}></option>`)}</datalist>
      <div class="list">${pantry ? this.renderList(pantry.items) : html`<div class="empty">${store && !store.connected ? NO_DATA_YET : 'Loading the pantry...'}</div>`}</div>
      ${this.edit ? this.renderEdit(this.edit, aisles) : nothing}
      ${renderConfirm(this.confirm, () => (this.confirm = null))}
      ${this.message ? html`<div class="toast" role="status">${this.message}</div>` : nothing}
    `;
  }

  private renderList(items: PantryItem[]) {
    const shown = filterPantry(items, this.show, this.search);
    if (!shown.length) return html`<div class="empty">${items.length ? 'Nothing matches.' : 'The pantry is empty.'}</div>`;
    return groupPantry(shown).map(
      (g) => html`<div class="group-title">${g.title}</div>
        ${g.items.map(
          (i) => html`<div class="item ${i.on_hand ? '' : 'out'}">
            <span class="name">${i.name}</span>
            <span class="state">
              ${i.on_hand ? 'on hand' : html`<span class="out-mark">OUT</span>`}
              ${i.added_on && i.on_hand ? html`<br />added ${i.added_on}` : nothing}
              ${i.exact_match ? html`<br />exact match` : nothing}
            </span>
            ${i.on_hand
              ? html`<button @click=${() => this.setOnHand(i, false)}>Mark out</button>`
              : html`<button @click=${() => this.setOnHand(i, true)}>Put back</button>`}
            <button class="plain" @click=${() => this.openEdit(i)} aria-label=${'Edit ' + i.name}>Edit</button>
          </div>`,
        )}`,
    );
  }

  private renderEdit(e: Edit, aisles: string[]) {
    return html`<ks-modal .heading=${'Edit ' + e.item.name} @close=${() => (this.edit = null)}>
      <form class="form" @submit=${(ev: Event) => (ev.preventDefault(), this.save())}>
        <label>Aisle
          <input .value=${e.aisle} list="ks-pantry-aisles" maxlength="100"
            @input=${(ev: Event) => (this.edit = { ...this.edit!, aisle: (ev.target as HTMLInputElement).value, error: '' })} />
        </label>
        <label>Added (YYYY-MM-DD, or blank)
          <input .value=${e.addedOn} placeholder="YYYY-MM-DD" inputmode="numeric" maxlength="10"
            @input=${(ev: Event) => (this.edit = { ...this.edit!, addedOn: (ev.target as HTMLInputElement).value, error: '' })} />
        </label>
        <label class="check">
          <input type="checkbox" .checked=${e.exactMatch}
            @change=${(ev: Event) => (this.edit = { ...this.edit!, exactMatch: (ev.target as HTMLInputElement).checked })} />
          Exact match only (this item covers only ingredients with exactly its name)
        </label>
        ${e.error ? html`<div class="error">${e.error}</div>` : nothing}
        <div class="actions">
          <button type="button" class="danger left" @click=${() => this.askRemove(e.item)}>Remove</button>
          <button type="button" @click=${() => (this.edit = null)}>Cancel</button>
          <button type="submit" class="primary">Save</button>
        </div>
      </form>
    </ks-modal>`;
  }
}

define('ks-pantry-view', KsPantryView);
