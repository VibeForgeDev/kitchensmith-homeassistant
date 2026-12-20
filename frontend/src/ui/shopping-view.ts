import { css, html, nothing } from 'lit';
import type { ShoppingItem } from '../types';
import { KsView } from './base';
import { baseStyles } from './styles';
import { formStyles } from './modal';
import { define } from './define';
import { renderConfirm, type Confirmation } from './confirm';
import { blankToNull, groupShopping, knownAisles, type ShoppingGroup } from '../logic/shopping';
import { amountText, NO_DATA_YET } from '../logic/text';

interface Edit {
  item: ShoppingItem;
  name: string;
  amount: string;
  unit: string;
  aisle: string;
  source: string;
  error: string;
}

/** The shopping list with every action in spec 3.1's table: add, check, edit, need to buy, remove, add the week, clear. */
export class KsShoppingView extends KsView {
  static properties = {
    ...KsView.properties,
    showChecked: { attribute: false },
    compact: { attribute: false },
    fill: { type: Boolean, reflect: true },
    edit: { state: true },
    confirm: { state: true },
  };

  declare showChecked: boolean;
  declare compact: boolean;
  declare fill: boolean;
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
      form.add {
        flex: none;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 8px;
        border-bottom: 1px solid var(--ks-line);
      }
      form.add .name {
        flex: 3 1 180px;
      }
      form.add .amount {
        flex: 1 1 70px;
        width: 80px;
      }
      form.add .unit {
        flex: 1 1 70px;
        width: 80px;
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
      .section {
        font-size: 13px;
        font-weight: 700;
        padding: 10px 12px 0;
        color: var(--ks-accent);
      }
      .item {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 0 4px 0 0;
        border-bottom: 1px solid var(--ks-line);
      }
      .check {
        flex: none;
        width: 48px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .what {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: baseline;
        gap: 10px;
        flex-wrap: wrap;
        padding: 6px 0;
      }
      .what .name {
        font-size: 16px;
      }
      .checked .name,
      .checked .amount {
        text-decoration: line-through;
        color: var(--ks-muted);
      }
      .amount {
        color: var(--ks-text);
        font-weight: 600;
        font-size: 14px;
      }
      .from {
        color: var(--ks-muted);
        font-size: 13px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 100%;
      }
      .item button {
        flex: none;
        font-size: 14px;
      }
      .footer {
        flex: none;
        display: flex;
        justify-content: space-between;
        gap: 8px;
        padding: 8px;
        border-top: 1px solid var(--ks-line);
      }
    `,
  ];

  constructor() {
    super();
    this.showChecked = true;
    this.compact = false;
    this.fill = false;
    this.edit = null;
    this.confirm = null;
  }

  private add(e: Event): void {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const field = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value;
    const name = field('name').trim();
    if (!name || !this.store) return;
    const fields: Record<string, unknown> = { name };
    const amount = blankToNull(field('amount'));
    const unit = blankToNull(field('unit'));
    if (amount) fields.amount = amount;
    if (unit) fields.unit = unit;
    const store = this.store;
    this.act(async () => {
      const r = await store.write<{ status: string }>('kitchensmith/shopping/add', fields);
      form.reset();
      (form.elements.namedItem('name') as HTMLInputElement).focus();
      if (r.status === 'merged') this.flash(name + ' was added to the row already on the list.');
      else if (r.status === 'duplicate') this.flash(name + ' is already on the list.');
    });
  }

  private setChecked(item: ShoppingItem, box: HTMLInputElement): void {
    const store = this.store;
    const checked = box.checked;
    if (!store) return;
    // Sets the check (never toggles), so a double tap can't undo it; a refused one puts the box back.
    this.act(() => store.write('kitchensmith/shopping/update', { item_id: item.id, checked })).then((done) => {
      if (!done) box.checked = item.checked;
    });
  }

  private needToBuy(item: ShoppingItem): void {
    const store = this.store;
    if (!store) return;
    this.act(async () => {
      const r = await store.write<{ pantry_marked_out: number }>('kitchensmith/shopping/need_to_buy', { item_id: item.id });
      this.flash(r.pantry_marked_out ? item.name + ' moved to buy, and marked out in the pantry.' : item.name + ' moved to buy.');
    });
  }

  private openEdit(item: ShoppingItem): void {
    this.edit = {
      item,
      name: item.name,
      amount: item.amount || '',
      unit: item.unit || '',
      aisle: item.aisle || '',
      source: item.source || '',
      error: '',
    };
  }

  private async save(): Promise<void> {
    const e = this.edit;
    const store = this.store;
    if (!e || !store) return;
    if (!e.name.trim()) {
      this.edit = { ...e, error: "The name can't be blank." };
      return;
    }
    const fields: Record<string, unknown> = { item_id: e.item.id };
    if (e.name.trim() !== e.item.name) fields.name = e.name.trim();
    if (blankToNull(e.amount) !== blankToNull(e.item.amount)) fields.amount = blankToNull(e.amount);
    if (blankToNull(e.unit) !== blankToNull(e.item.unit)) fields.unit = blankToNull(e.unit);
    if (blankToNull(e.aisle) !== blankToNull(e.item.aisle)) fields.aisle = blankToNull(e.aisle);
    if (blankToNull(e.source) !== blankToNull(e.item.source)) fields.source = blankToNull(e.source);
    if (Object.keys(fields).length === 1) {
      this.edit = null;
      return;
    }
    if (await this.act(() => store.write('kitchensmith/shopping/update', fields))) this.edit = null;
  }

  private askRemove(item: ShoppingItem): void {
    const store = this.store;
    if (!store) return;
    this.edit = null;
    this.confirm = {
      heading: 'Remove ' + item.name + '?',
      text: 'It comes off the shopping list on every device.',
      action: 'Remove',
      run: () => this.act(() => store.write('kitchensmith/shopping/remove', { item_id: item.id })),
    };
  }

  private askClear(): void {
    const store = this.store;
    if (!store) return;
    this.confirm = {
      heading: 'Clear the shopping list?',
      text: 'Every row comes off, on every device. This cannot be undone.',
      action: 'Clear the list',
      run: () => this.act(() => store.write('kitchensmith/shopping/clear'), 'The shopping list is clear.'),
    };
  }

  private addWeek(): void {
    const store = this.store;
    if (!store) return;
    this.act(async () => {
      const r = await store.write<{ meals: number }>('kitchensmith/shopping/add_week');
      this.flash(
        r.meals
          ? "This week's " + r.meals + (r.meals === 1 ? ' meal is' : ' meals are') + ' on the list.'
          : 'Nothing is planned this week.',
      );
    });
  }

  render() {
    const store = this.store;
    const shopping = store && store.shopping;
    const aisles = knownAisles(shopping ? shopping.items : [], store && store.pantry ? store.pantry.items : []);
    return html`
      <form class="add" @submit=${this.add}>
        <input class="name" name="name" placeholder="Add an item" aria-label="Item name" autocomplete="off" maxlength="200" />
        <input class="amount" name="amount" placeholder="Amount" aria-label="Amount" autocomplete="off" maxlength="50" />
        <input class="unit" name="unit" placeholder="Unit" aria-label="Unit" autocomplete="off" maxlength="50" />
        <button class="primary" type="submit">Add</button>
      </form>
      <div class="list">${shopping ? this.renderList(shopping.items) : html`<div class="empty">${store && !store.connected ? NO_DATA_YET : 'Loading the list...'}</div>`}</div>
      <div class="footer">
        <button @click=${this.addWeek}>Add this week's meals</button>
        <button class="danger" @click=${this.askClear} ?disabled=${!shopping || !shopping.items.length}>Clear the list...</button>
      </div>
      ${this.edit ? this.renderEdit(this.edit, aisles) : nothing}
      ${renderConfirm(this.confirm, () => (this.confirm = null))}
      ${this.message ? html`<div class="toast" role="status">${this.message}</div>` : nothing}
    `;
  }

  private renderList(items: ShoppingItem[]) {
    if (!items.length) return html`<div class="empty">The shopping list is empty.</div>`;
    const groups = groupShopping(items, this.showChecked);
    if (!groups.toBuy.length && !groups.inKitchen) return html`<div class="empty">Everything is checked off.</div>`;
    return html`
      ${groups.toBuy.length ? html`<div class="section">Need to buy</div>` : nothing}
      ${groups.toBuy.map((g) => this.renderGroup(g))}
      ${groups.inKitchen ? this.renderGroup(groups.inKitchen) : nothing}
    `;
  }

  private renderGroup(g: ShoppingGroup) {
    return html`${g.pantry ? html`<div class="section">${g.title}</div>` : html`<div class="group-title">${g.title}</div>`}
      ${g.items.map((i) => this.renderItem(i))}`;
  }

  private renderItem(i: ShoppingItem) {
    const amount = amountText(i.amount, i.unit);
    return html`<div class="item ${i.checked ? 'checked' : ''}">
      <label class="check">
        <input
          type="checkbox"
          .checked=${i.checked}
          aria-label=${'Got ' + i.name}
          @change=${(e: Event) => this.setChecked(i, e.target as HTMLInputElement)}
        />
      </label>
      <div class="what">
        <span class="name">${i.name}</span>
        ${amount ? html`<span class="amount">${amount}</span>` : nothing}
        ${i.source && !this.compact ? html`<span class="from">From: ${i.source}</span>` : nothing}
      </div>
      ${i.in_pantry ? html`<button @click=${() => this.needToBuy(i)}>Need to buy</button>` : nothing}
      <button class="plain" @click=${() => this.openEdit(i)} aria-label=${'Edit ' + i.name}>Edit</button>
    </div>`;
  }

  private renderEdit(e: Edit, aisles: string[]) {
    const set = (key: keyof Edit) => (ev: Event) => {
      this.edit = { ...this.edit!, [key]: (ev.target as HTMLInputElement).value, error: '' };
    };
    return html`<ks-modal .heading=${'Edit ' + e.item.name} @close=${() => (this.edit = null)}>
      <form class="form" @submit=${(ev: Event) => (ev.preventDefault(), this.save())}>
        <label>Name <input .value=${e.name} @input=${set('name')} maxlength="200" /></label>
        <div class="row">
          <label>Amount <input .value=${e.amount} @input=${set('amount')} maxlength="50" /></label>
          <label>Unit <input .value=${e.unit} @input=${set('unit')} maxlength="50" /></label>
        </div>
        <label>Aisle <input .value=${e.aisle} @input=${set('aisle')} list="ks-aisles" maxlength="100" /></label>
        <datalist id="ks-aisles">${aisles.map((a) => html`<option value=${a}></option>`)}</datalist>
        <label>From <input .value=${e.source} @input=${set('source')} maxlength="500" /></label>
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

define('ks-shopping-view', KsShoppingView);
