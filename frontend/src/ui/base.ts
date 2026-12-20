import { LitElement } from 'lit';
import type { KsStore } from '../store';
import { errorMessage } from '../logic/text';

/** A screen fed by the shared store: re-renders on every change, and shows a short message after an action. */
export class KsView extends LitElement {
  static properties = {
    store: { attribute: false },
    message: { state: true },
  };

  declare store: KsStore | undefined;
  declare message: string;
  private unlisten: (() => void) | null = null;
  private listened: KsStore | undefined;
  private messageTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    super();
    this.message = '';
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.relisten();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.unlisten) this.unlisten();
    this.unlisten = null;
    this.listened = undefined;
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('store')) this.relisten();
    const themes = this.store && this.store.hass.themes;
    this.toggleAttribute('dark', !!(themes && themes.darkMode));
  }

  private relisten(): void {
    if (!this.isConnected || this.store === this.listened) return;
    if (this.unlisten) this.unlisten();
    this.listened = this.store;
    this.unlisten = this.store ? this.store.listen(() => this.storeChanged()) : null;
    if (this.store) this.storeReady();
  }

  /** Called once a store is attached. */
  protected storeReady(): void {}

  protected storeChanged(): void {
    this.requestUpdate();
  }

  flash(text: string): void {
    this.message = text;
    if (this.messageTimer) clearTimeout(this.messageTimer);
    this.messageTimer = setTimeout(() => (this.message = ''), 4000);
  }

  /** Runs a write; a refusal is shown as its sentence. True when it was done. */
  async act(run: () => Promise<unknown>, done?: string): Promise<boolean> {
    try {
      await run();
      if (done) this.flash(done);
      return true;
    } catch (err) {
      this.flash(errorMessage(err));
      return false;
    }
  }
}
