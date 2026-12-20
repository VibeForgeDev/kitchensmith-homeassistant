import { css, html, nothing } from 'lit';
import { KsView } from './base';
import { baseStyles } from './styles';
import { define } from './define';
import { thumb } from './thumb';
import { openRecipe } from './recipe-view';
import { categoriesOf, recipeRows } from '../logic/recipes';
import { errorMessage } from '../logic/text';

const PAGE = 120;

/**
 * The recipe browser (spec 3.1, "Recipes tab"): names, categories and subcategories only; a tap fetches that one recipe
 * in full. Category chips are a left column on a wide screen. Rows are drawn a page at a time as the list scrolls.
 */
export class KsRecipesView extends KsView {
  static properties = {
    ...KsView.properties,
    category: { attribute: false },
    fill: { type: Boolean, reflect: true },
    search: { state: true },
    limit: { state: true },
    loadError: { state: true },
    wide: { state: true },
  };

  declare category: string | null;
  declare fill: boolean;
  declare search: string;
  declare limit: number;
  declare loadError: string;
  declare wide: boolean;

  static styles = [
    baseStyles,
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
        gap: 8px;
      }
      .top input {
        flex: 1;
      }
      .main {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      .chips {
        flex: none;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 0 8px 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 200px;
      }
      .chip {
        text-align: left;
        border-radius: 22px;
        font-size: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .chip[aria-pressed='true'] {
        background: var(--ks-accent);
        border-color: var(--ks-accent);
        color: #fff;
      }
      .narrow .main {
        flex-direction: column;
      }
      .narrow .chips {
        flex-direction: row;
        width: auto;
        overflow-x: auto;
        overflow-y: hidden;
      }
      .narrow .chip {
        flex: none;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 0 8px 12px;
      }
      :host(:not([fill])) .list {
        max-height: 480px;
      }
      .heading {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--ks-muted);
        padding: 12px 8px 2px;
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
        padding: 6px 8px 6px 12px;
      }
      .row .name {
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        color: var(--ks-muted);
      }
      .more {
        width: 100%;
        margin-top: 8px;
      }
    `,
  ];

  constructor() {
    super();
    this.category = null;
    this.fill = false;
    this.search = '';
    this.limit = PAGE;
    this.loadError = '';
    this.wide = true;
  }

  private ro: ResizeObserver | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver((entries) => {
        const w = entries[0] ? entries[0].contentRect.width : 1000;
        const wide = w >= 600;
        if (wide !== this.wide) this.wide = wide;
      });
      this.ro.observe(this);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.ro) this.ro.disconnect();
    this.ro = null;
  }

  protected storeReady(): void {
    this.load(false);
  }

  private load(force: boolean): void {
    if (!this.store) return;
    this.store.loadRecipes(force).then(
      () => (this.loadError = ''),
      (err) => (this.loadError = errorMessage(err)),
    );
  }

  private pick(category: string | null): void {
    this.category = category;
    this.limit = PAGE;
  }

  private onScroll(e: Event): void {
    const el = e.target as HTMLElement;
    if (el.scrollTop + el.clientHeight > el.scrollHeight - 400) this.limit += PAGE;
  }

  render() {
    const store = this.store;
    const list = store && store.recipes;
    if (!list) {
      return html`<div class="empty">
        ${this.loadError ? html`${this.loadError} <button @click=${() => this.load(true)}>Try again</button>` : 'Loading recipes...'}
      </div>`;
    }
    const cats = list.categories && list.categories.length ? list.categories : categoriesOf(list.recipes);
    const rows = recipeRows(list.recipes, this.category, this.search);
    const shown = rows.slice(0, this.limit);
    return html`<div class="${this.wide ? '' : 'narrow'}" style="display:flex;flex-direction:column;flex:1;min-height:0">
      <div class="top">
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
      <div class="main">
        <div class="chips" role="group" aria-label="Categories">
          <button class="chip" aria-pressed=${this.category === null} @click=${() => this.pick(null)}>All (${list.count})</button>
          ${cats.map(
            (c) => html`<button class="chip" aria-pressed=${this.category === c} @click=${() => this.pick(c)}>${c}</button>`,
          )}
        </div>
        <div class="list" @scroll=${this.onScroll}>
          ${shown.length
            ? shown.map((r) =>
                r.kind === 'heading'
                  ? html`<div class="heading">${r.label}</div>`
                  : html`<button class="row" @click=${() => store && r.recipe && openRecipe(store, r.recipe.id)}>
                      ${thumb(r.recipe ? r.recipe.thumb : undefined)}
                      <span class="name"
                        >${r.recipe && r.recipe.subcategory
                          ? html`<span class="sub">${r.recipe.subcategory} /</span> ${r.recipe.name}`
                          : r.label}</span
                      >
                    </button>`,
              )
            : html`<div class="empty">No recipes match.</div>`}
          ${rows.length > shown.length
            ? html`<button class="more" @click=${() => (this.limit += PAGE)}>Show more (${rows.length - shown.length})</button>`
            : nothing}
        </div>
      </div>
    </div>`;
  }
}

define('ks-recipes-view', KsRecipesView);
