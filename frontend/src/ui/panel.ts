import { LitElement, css, html, nothing } from 'lit';
import type { Hass } from '../types';
import { storeFor, type KsStore } from '../store';
import { baseStyles } from './styles';
import { define } from './define';
import { isKiosk, sidebarChange } from '../logic/kiosk';
import { tabFromSearch, withoutTab } from '../logic/links';

const KIOSK_HID_KEY = 'kitchensmith-kiosk-hid-sidebar';
import { NOT_ANSWERING } from '../logic/text';
import './meals-view';
import './recipes-view';
import './shopping-view';
import './pantry-view';

type Tab = 'meals' | 'recipes' | 'shopping' | 'pantry';
const TABS: Array<[Tab, string]> = [
  ['meals', 'Meals'],
  ['recipes', 'Recipes'],
  ['shopping', 'Shopping'],
  ['pantry', 'Pantry'],
];
const TAB_KEY = 'kitchensmith-panel-tab';

/**
 * The KitchenSmith panel in Home Assistant's sidebar (spec 3.1): Meals, Recipes, Shopping and Pantry under a slim tab
 * bar, laid out first for an iPad Air 2 in landscape in Safari 15. `?kiosk` in the address hides Home Assistant's
 * sidebar so the kitchen iPad stays here.
 */
export class KitchenSmithPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    route: { attribute: false },
    panel: { attribute: false },
    tab: { state: true },
    pcName: { state: true },
  };

  declare hass: Hass | undefined;
  declare narrow: boolean;
  declare route: unknown;
  declare panel: { config?: { entry_id?: string } } | undefined;
  declare tab: Tab;
  declare pcName: string;
  private store: KsStore | undefined;
  private unlisten: (() => void) | null = null;
  private kiosk = isKiosk(window.location.search);

  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 100vh;
        background: var(--ks-page);
      }
      nav {
        flex: none;
        display: flex;
        align-items: center;
        gap: 2px;
        height: 48px;
        padding: 0 6px;
        background: var(--app-header-background-color, var(--ks-surface));
        color: var(--app-header-text-color, var(--ks-text));
        border-bottom: 1px solid var(--ks-line);
        overflow-x: auto;
        overflow-y: hidden;
      }
      nav button {
        border: none;
        background: transparent;
        color: inherit;
        border-radius: 0;
        border-bottom: 3px solid transparent;
        height: 48px;
        font-size: 15px;
        flex: none;
      }
      nav button[aria-selected='true'] {
        border-bottom-color: var(--ks-accent);
        font-weight: 700;
      }
      .brand {
        font-weight: 700;
        font-size: 16px;
        padding: 0 10px 0 6px;
        flex: none;
      }
      .pc {
        margin-left: auto;
        padding: 0 8px;
        font-size: 12px;
        opacity: 0.7;
        white-space: nowrap;
        flex: none;
      }
      .menu {
        font-size: 22px;
      }
      main {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      main > * {
        flex: 1;
        min-height: 0;
      }
      .scroll {
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      @media (max-width: 600px) {
        .brand,
        .pc {
          display: none;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.narrow = false;
    this.pcName = '';
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(TAB_KEY);
    } catch (e) {
      saved = null;
    }
    this.tab = TABS.some(([t]) => t === saved) ? (saved as Tab) : 'meals';
  }

  /** `?tab=recipes` (a card's +) opens that tab and is then taken out of the address, leaving `?kiosk` as it was. */
  private tabFromAddress(): void {
    const asked = tabFromSearch(window.location.search);
    if (!asked) return;
    this.pick(asked);
    try {
      window.history.replaceState(window.history.state, '', window.location.pathname + withoutTab(window.location.search) + window.location.hash);
    } catch (e) {
      // The tab is open; the address just keeps its ?tab=.
    }
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.tabFromAddress();
    this.kiosk = isKiosk(window.location.search);
    let hid = false;
    try {
      hid = window.localStorage.getItem(KIOSK_HID_KEY) === '1';
    } catch (e) {
      hid = false;
    }
    const change = sidebarChange(this.kiosk, hid);
    if (change.dock) {
      this.dispatchEvent(new CustomEvent('hass-dock-sidebar', { detail: { dock: change.dock }, bubbles: true, composed: true }));
    }
    try {
      if (change.hidByKiosk) window.localStorage.setItem(KIOSK_HID_KEY, '1');
      else window.localStorage.removeItem(KIOSK_HID_KEY);
    } catch (e) {
      // Private browsing: nothing is remembered.
    }
    this.attach();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.unlisten) this.unlisten();
    this.unlisten = null;
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('hass') || changed.has('panel')) this.attach();
    if (changed.has('route')) this.tabFromAddress();
    const themes = this.hass && this.hass.themes;
    this.toggleAttribute('dark', !!(themes && themes.darkMode));
  }

  private attach(): void {
    if (!this.hass || !this.isConnected) return;
    const entryId = this.panel && this.panel.config ? this.panel.config.entry_id : undefined;
    const store = storeFor(this.hass, entryId);
    if (store === this.store && this.unlisten) return;
    if (this.unlisten) this.unlisten();
    this.store = store;
    this.unlisten = store.listen(() => this.requestUpdate());
    store.call<{ name: string }>('kitchensmith/info').then(
      (info) => (this.pcName = info.name || ''),
      () => undefined,
    );
  }

  private pick(tab: Tab): void {
    this.tab = tab;
    try {
      window.localStorage.setItem(TAB_KEY, tab);
    } catch (e) {
      // Private browsing: the tab just isn't remembered.
    }
  }

  private toggleMenu(): void {
    this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
  }

  render() {
    const store = this.store;
    return html`
      <nav role="tablist" aria-label="KitchenSmith">
        ${(this.narrow || (this.hass && (this.hass as { dockedSidebar?: string }).dockedSidebar === 'always_hidden')) && !this.kiosk
          ? html`<button class="menu" @click=${this.toggleMenu} aria-label="Home Assistant menu">&#9776;</button>`
          : nothing}
        <span class="brand">KitchenSmith</span>
        ${TABS.map(
          ([t, label]) => html`<button role="tab" aria-selected=${this.tab === t} @click=${() => this.pick(t)}>${label}</button>`,
        )}
        ${this.pcName ? html`<span class="pc">${this.pcName}</span>` : nothing}
      </nav>
      ${store && !store.connected ? html`<div class="bar" role="status">${NOT_ANSWERING}</div>` : nothing}
      <main>${this.renderTab(store)}</main>
    `;
  }

  private renderTab(store: KsStore | undefined) {
    if (!store) return html`<div class="empty">Loading...</div>`;
    switch (this.tab) {
      case 'recipes':
        return html`<ks-recipes-view fill .store=${store}></ks-recipes-view>`;
      case 'shopping':
        return html`<ks-shopping-view fill .store=${store}></ks-shopping-view>`;
      case 'pantry':
        return html`<ks-pantry-view fill .store=${store}></ks-pantry-view>`;
      default:
        return html`<div class="scroll"><ks-meals-view .store=${store} .photos=${'all'}></ks-meals-view></div>`;
    }
  }
}

define('kitchensmith-panel', KitchenSmithPanel);
