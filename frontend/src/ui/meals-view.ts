import { css, html, nothing } from 'lit';
import type { Day, PlannedRecipe } from '../types';
import { KsView } from './base';
import { baseStyles } from './styles';
import { define } from './define';
import { openRecipe } from './recipe-view';
import { dayTone, shortDate, windowDays } from '../logic/meals';
import { NO_DATA_YET, NOTHING_PLANNED } from '../logic/text';

/**
 * Planned meals (spec 3.1, "Meals tab"): each day's Breakfast, Lunch and Dinner, past days dimmed, today marked with
 * photos. A tap opens the recipe at the meal's servings. Read-only.
 */
export class KsMealsView extends KsView {
  static properties = {
    ...KsView.properties,
    daysBack: { attribute: false },
    daysAhead: { attribute: false },
    slots: { attribute: false },
    photos: { attribute: false },
    columns: { attribute: false },
    todayOnly: { attribute: false },
  };

  declare daysBack: number;
  declare daysAhead: number;
  declare slots: string[];
  /** Photos: "today" (the default), "all" or "none". */
  declare photos: string;
  /** Two columns of days on a wide screen. */
  declare columns: boolean;
  /** The today card: one day, large. */
  declare todayOnly: boolean;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }
      .days {
        padding: 6px 8px;
      }
      .days.two {
        column-count: 2;
        column-gap: 12px;
      }
      .day {
        display: flex;
        gap: 8px;
        padding: 4px 4px;
        border-bottom: 1px solid var(--ks-line);
        -webkit-column-break-inside: avoid;
        break-inside: avoid;
      }
      .day.past {
        opacity: 0.55;
      }
      .day.today {
        background: var(--ks-accent-tint);
        border-radius: 10px;
        border-bottom: none;
        margin: 4px 0;
        padding: 6px;
      }
      .date {
        flex: none;
        width: 92px;
        padding-top: 12px;
        font-weight: 600;
        font-size: 14px;
      }
      .today .date {
        color: var(--ks-accent);
      }
      .today-mark {
        display: block;
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .slots {
        flex: 1;
        min-width: 0;
      }
      .slot {
        display: flex;
        align-items: flex-start;
        gap: 6px;
      }
      .slot-name {
        flex: none;
        width: 74px;
        padding-top: 12px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .slot-name.Breakfast {
        color: var(--ks-breakfast);
      }
      .slot-name.Lunch {
        color: var(--ks-lunch);
      }
      .slot-name.Dinner {
        color: var(--ks-dinner);
      }
      .recipes {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        gap: 0 4px;
      }
      .recipe {
        display: flex;
        align-items: center;
        gap: 8px;
        border: none;
        background: transparent;
        padding: 0 6px;
        text-align: left;
        max-width: 100%;
        font-size: 15px;
      }
      .recipe span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .recipe img {
        width: 40px;
        height: 40px;
        border-radius: 6px;
        object-fit: cover;
        flex: none;
      }
      .nothing {
        padding: 12px 0 12px 6px;
        color: var(--ks-muted);
        font-size: 14px;
      }
      .big .recipe {
        font-size: 20px;
        min-height: 72px;
      }
      .big .recipe img {
        width: 64px;
        height: 64px;
      }
      .big .slot-name {
        padding-top: 26px;
        width: 90px;
      }
      .big .date {
        display: none;
      }
      @media (max-width: 520px) {
        .day {
          flex-direction: column;
          gap: 0;
        }
        .date {
          width: auto;
          padding-top: 6px;
        }
        .today-mark {
          display: inline;
          margin-right: 6px;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.daysBack = 2;
    this.daysAhead = 7;
    this.slots = [];
    this.photos = 'today';
    this.columns = false;
    this.todayOnly = false;
  }

  private open(r: PlannedRecipe): void {
    if (this.store) openRecipe(this.store, r.id, r.planned_servings);
  }

  render() {
    const store = this.store;
    if (!store || !store.meals) return html`<div class="empty">${store && !store.connected ? NO_DATA_YET : 'Loading meals...'}</div>`;
    const back = this.todayOnly ? 0 : this.daysBack;
    const ahead = this.todayOnly ? 0 : this.daysAhead;
    const days = windowDays(store.meals, { daysBack: back, daysAhead: ahead, slots: this.slots });
    if (!days.length) return html`<div class="empty">${NOTHING_PLANNED}</div>`;
    return html`<div class="days ${this.columns && days.length > 4 ? 'two' : ''} ${this.todayOnly ? 'big' : ''}">
      ${days.map((d) => this.renderDay(d, store.meals!.today))}
    </div>`;
  }

  private renderDay(d: Day, today: string) {
    const tone = dayTone(d, today);
    const showPhotos = this.photos === 'all' || (this.photos !== 'none' && tone === 'today');
    return html`<div class="day ${tone}">
      <div class="date">${tone === 'today' ? html`<span class="today-mark">Today</span>` : nothing}${shortDate(d.date)}</div>
      <div class="slots">
        ${d.slots.length
          ? d.slots.map(
              (s) => html`<div class="slot">
                <div class="slot-name ${s.slot}">${s.slot}</div>
                <div class="recipes">
                  ${s.recipes.map(
                    (r) => html`<button class="recipe" @click=${() => this.open(r)}>
                      ${showPhotos && r.thumb ? html`<img src=${r.thumb} alt="" loading="lazy" />` : nothing}
                      <span>${r.name}</span>
                    </button>`,
                  )}
                </div>
              </div>`,
            )
          : html`<div class="nothing">${NOTHING_PLANNED}</div>`}
      </div>
    </div>`;
  }
}

define('ks-meals-view', KsMealsView);
