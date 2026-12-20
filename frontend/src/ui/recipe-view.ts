import { css, html, nothing } from 'lit';
import type { KsStore } from '../store';
import type { Recipe } from '../types';
import { KsView } from './base';
import { baseStyles } from './styles';
import { define } from './define';
import { sections, stars, stepServings } from '../logic/ingredients';
import { errorMessage } from '../logic/text';

const NARROW_PX = 700;

/**
 * A recipe full screen (spec 3.1, "Recipe, full screen"): ingredients and steps side by side, each column scrolling by
 * itself under a one-row header. Below 700 px wide they become two tabs. Drawn over the whole viewport.
 */
export class KsRecipeView extends KsView {
  static properties = {
    ...KsView.properties,
    recipeId: { attribute: false },
    servings: { attribute: false },
    recipe: { state: true },
    error: { state: true },
    narrow: { state: true },
    tab: { state: true },
    photoOpen: { state: true },
    infoOpen: { state: true },
    busy: { state: true },
  };

  declare recipeId: number;
  declare servings: string | null;
  declare recipe: Recipe | null;
  declare error: string;
  declare narrow: boolean;
  declare tab: 'ingredients' | 'steps';
  declare photoOpen: boolean;
  declare infoOpen: boolean;
  declare busy: boolean;
  private loadSeq = 0;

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
        background: var(--ks-page);
        display: flex;
        flex-direction: column;
        animation: ks-fade 0.15s ease-out;
      }
      header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 64px;
        padding: 4px 8px;
        background: var(--ks-surface);
        border-bottom: 1px solid var(--ks-line);
      }
      .thumb {
        flex: none;
        width: 56px;
        height: 56px;
        padding: 0;
        border: none;
        border-radius: 8px;
        overflow: hidden;
        background: var(--ks-line);
      }
      .thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .title {
        flex: 1;
        min-width: 0;
      }
      .name {
        font-size: 19px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .meta {
        font-size: 13px;
        color: var(--ks-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .stars {
        color: #d89a1c;
        letter-spacing: 1px;
      }
      .stepper {
        flex: none;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .stepper .count {
        min-width: 64px;
        text-align: center;
        font-size: 14px;
        line-height: 1.1;
      }
      .stepper .count b {
        display: block;
        font-size: 17px;
      }
      header.narrow {
        flex-wrap: wrap;
        row-gap: 0;
      }
      header.narrow .name {
        white-space: normal;
        font-size: 17px;
      }
      header.narrow .stepper {
        order: 5;
        width: 100%;
        justify-content: center;
      }
      .tabs {
        flex: none;
        display: flex;
        background: var(--ks-surface);
        border-bottom: 1px solid var(--ks-line);
      }
      .tabs button {
        flex: 1;
        border: none;
        border-radius: 0;
        border-bottom: 3px solid transparent;
        background: transparent;
      }
      .tabs button[aria-selected='true'] {
        border-bottom-color: var(--ks-accent);
        font-weight: 600;
      }
      .body {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      .col {
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 14px 16px;
      }
      .ingredients {
        width: 36%;
        border-right: 1px solid var(--ks-line);
        background: var(--ks-surface);
      }
      .steps {
        width: 64%;
      }
      .narrow .ingredients,
      .narrow .steps {
        width: 100%;
        border-right: none;
      }
      h3 {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--ks-muted);
        margin: 0 0 6px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li.ing {
        padding: 3px 0;
        border-bottom: 1px solid var(--ks-line);
        font-size: 15px;
        line-height: 1.3;
      }
      .ing-note {
        color: var(--ks-muted);
        font-size: 13px;
      }
      .section {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 10px 0 2px;
        font-size: 13px;
        font-weight: 600;
        color: var(--ks-accent);
      }
      .section::after {
        content: '';
        flex: 1;
        border-top: 1px solid var(--ks-line);
      }
      ol {
        margin: 0;
        padding: 0 0 0 26px;
      }
      ol li {
        font-size: 17px;
        line-height: 1.4;
        margin: 0 0 9px;
        padding-left: 2px;
      }
      .notes {
        margin-top: 14px;
      }
      .notes p {
        margin: 0 0 6px;
      }
      .add {
        margin-top: 12px;
        width: 100%;
      }
      .center {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        color: var(--ks-muted);
        text-align: center;
      }
      .photo {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 12;
        background: rgba(0, 0, 0, 0.88);
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        border-radius: 0;
        padding: 0;
        animation: ks-fade 0.15s ease-out;
      }
      .photo img {
        max-width: 100%;
        max-height: 100%;
      }
      .info {
        position: absolute;
        top: 64px;
        right: 8px;
        z-index: 11;
        width: 320px;
        max-width: calc(100% - 16px);
        background: var(--ks-surface);
        border: 1px solid var(--ks-line);
        border-radius: 10px;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
        padding: 12px 14px;
        font-size: 14px;
        animation: ks-fade 0.15s ease-out;
      }
      .info dt {
        color: var(--ks-muted);
        font-size: 12px;
        margin-top: 6px;
      }
      .info dd {
        margin: 0;
        word-break: break-word;
      }
      .info a {
        color: var(--ks-accent);
      }
    `,
  ];

  constructor() {
    super();
    this.recipe = null;
    this.error = '';
    this.servings = null;
    this.narrow = window.innerWidth < NARROW_PX;
    this.tab = 'ingredients';
    this.photoOpen = false;
    this.infoOpen = false;
    this.busy = false;
  }

  private onResize = () => {
    this.narrow = window.innerWidth < NARROW_PX;
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (this.photoOpen) this.photoOpen = false;
    else if (this.infoOpen) this.infoOpen = false;
    else this.close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKey);
    if (this.store && this.store.hass.themes && this.store.hass.themes.darkMode) this.setAttribute('dark', '');
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKey);
  }

  protected storeReady(): void {
    this.load(this.servings);
  }

  private async load(servings: string | null): Promise<void> {
    if (!this.store) return;
    const seq = ++this.loadSeq;
    this.busy = true;
    try {
      const r = await this.store.recipe(this.recipeId, servings);
      if (seq !== this.loadSeq) return;
      this.recipe = r;
      this.error = '';
    } catch (err) {
      if (seq !== this.loadSeq) return;
      if (this.recipe) this.flash(errorMessage(err));
      else this.error = errorMessage(err);
    } finally {
      if (seq === this.loadSeq) this.busy = false;
    }
  }

  close(): void {
    this.dispatchEvent(new CustomEvent('closed', { bubbles: true, composed: true }));
    if (this.parentNode) this.parentNode.removeChild(this);
  }

  private step(delta: number): void {
    if (!this.recipe) return;
    const next = stepServings(this.recipe.servings, delta);
    if (next) this.load(next);
  }

  private addToList(): void {
    const r = this.recipe;
    const store = this.store;
    if (!r || !store) return;
    const fields: Record<string, unknown> = { recipe_id: r.id };
    if (r.servings) fields.servings = r.servings;
    this.act(() => store.write('kitchensmith/shopping/add_recipe', fields), r.name + "'s ingredients are on the shopping list.");
  }

  render() {
    const r = this.recipe;
    if (!r) {
      return html`<header>
          <button class="plain" @click=${this.close} aria-label="Back">&larr;</button>
          <div class="title"><div class="name">${this.error ? 'Recipe' : 'Loading...'}</div></div>
        </header>
        <div class="center">${this.error || ''}</div>`;
    }
    const metaParts: unknown[] = [];
    const cat = [r.category, r.subcategory].filter((v) => v).join(' > ');
    if (cat) metaParts.push(cat);
    if (r.rating) metaParts.push(html`<span class="stars" aria-label=${r.rating + ' stars'}>${stars(r.rating)}</span>`);
    if (r.oven) metaParts.push('Oven ' + r.oven);
    const meta = metaParts.map((p, i) => html`${i ? ' \u00b7 ' : ''}${p}`);
    const hasInfo = r.tags.length || r.cookbook || r.author || r.source_url;
    return html`
      <header class=${this.narrow ? 'narrow' : ''}>
        <button class="plain" @click=${this.close} aria-label="Back">&larr;</button>
        ${r.has_photo && r.thumb
          ? html`<button class="thumb" @click=${() => (this.photoOpen = true)} aria-label="Show the photo">
              <img src=${r.thumb} alt="" />
            </button>`
          : nothing}
        <div class="title">
          <div class="name">${r.name}</div>
          <div class="meta">${meta}</div>
        </div>
        <div class="stepper">
          ${r.can_scale
            ? html`<button @click=${() => this.step(-1)} ?disabled=${this.busy} aria-label="Fewer servings">-</button>`
            : nothing}
          <div class="count"><b>${r.servings || '-'}</b>${r.servings_unit || 'servings'}</div>
          ${r.can_scale
            ? html`<button @click=${() => this.step(1)} ?disabled=${this.busy} aria-label="More servings">+</button>`
            : nothing}
        </div>
        ${hasInfo
          ? html`<button class="plain" @click=${() => (this.infoOpen = !this.infoOpen)} aria-label="More about this recipe">i</button>`
          : nothing}
      </header>
      ${this.narrow
        ? html`<div class="tabs" role="tablist">
            <button role="tab" aria-selected=${this.tab === 'ingredients'} @click=${() => (this.tab = 'ingredients')}>Ingredients</button>
            <button role="tab" aria-selected=${this.tab === 'steps'} @click=${() => (this.tab = 'steps')}>Steps</button>
          </div>`
        : nothing}
      <div class="body ${this.narrow ? 'narrow' : ''}">
        ${!this.narrow || this.tab === 'ingredients' ? this.renderIngredients(r) : nothing}
        ${!this.narrow || this.tab === 'steps' ? this.renderSteps(r) : nothing}
      </div>
      ${this.infoOpen ? this.renderInfo(r) : nothing}
      ${this.photoOpen && r.photo
        ? html`<button class="photo" @click=${() => (this.photoOpen = false)} aria-label="Close the photo">
            <img src=${r.photo} alt=${r.name} />
          </button>`
        : nothing}
      ${this.message ? html`<div class="toast" role="status">${this.message}</div>` : nothing}
    `;
  }

  private renderIngredients(r: Recipe) {
    return html`<div class="col ingredients">
      <h3>Ingredients</h3>
      ${sections(r.ingredients).map(
        (s) => html`${s.title ? html`<div class="section">${s.title}</div>` : nothing}
          <ul>
            ${s.items.map(
              (i) => html`<li class="ing">
                ${i.text}${i.notes.length ? html` <span class="ing-note">${i.notes.join('; ')}</span>` : nothing}
              </li>`,
            )}
          </ul>`,
      )}
      ${r.ingredients.length
        ? html`<button class="add" @click=${this.addToList}>+ Add ingredients to shopping list</button>`
        : html`<div class="muted">No ingredients.</div>`}
    </div>`;
  }

  private renderSteps(r: Recipe) {
    return html`<div class="col steps">
      <h3>Steps</h3>
      ${r.steps.length ? html`<ol>${r.steps.map((s) => html`<li>${s}</li>`)}</ol>` : html`<div class="muted">No steps.</div>`}
      ${r.notes.length
        ? html`<div class="notes">
            <h3>Notes</h3>
            ${r.notes.map((n) => html`<p>${n}</p>`)}
          </div>`
        : nothing}
    </div>`;
  }

  private renderInfo(r: Recipe) {
    const safeUrl = r.source_url && /^https?:\/\//i.test(r.source_url) ? r.source_url : null;
    return html`<div class="info" role="dialog" aria-label="About this recipe">
      <dl>
        ${r.tags.length ? html`<dt>Tags</dt><dd>${r.tags.join(', ')}</dd>` : nothing}
        ${r.cookbook ? html`<dt>Cookbook</dt><dd>${r.cookbook}</dd>` : nothing}
        ${r.author ? html`<dt>Author</dt><dd>${r.author}</dd>` : nothing}
        ${r.source_url
          ? html`<dt>Source</dt>
              <dd>${safeUrl ? html`<a href=${safeUrl} target="_blank" rel="noopener noreferrer">${r.source_url}</a>` : r.source_url}</dd>`
          : nothing}
      </dl>
    </div>`;
  }
}

define('ks-recipe-view', KsRecipeView);

/** Opens a recipe over the whole viewport, for the panel and every card alike. */
export function openRecipe(store: KsStore, recipeId: number, servings?: string | null): KsRecipeView {
  const view = document.createElement('ks-recipe-view') as KsRecipeView;
  view.recipeId = recipeId;
  view.servings = servings || null;
  view.store = store;
  document.body.appendChild(view);
  return view;
}
