// One live connection to the integration's data per Home Assistant connection and entry, shared by the panel and
// every card on the page (docs/WEBSOCKET.md, "Live updates").
import type { Hass, Meals, Pantry, Recipe, RecipeList, Shopping, SubscribeEvent } from './types';
import { isUnavailable } from './logic/text';
import { localDate } from './logic/meals';

type Listener = () => void;

const RECIPES_MAX_AGE_MS = 5 * 60 * 1000;
const DAY_CHECK_MS = 60 * 1000;

export class KsStore {
  hass: Hass;
  readonly entryId: string | undefined;
  connected = true;
  shopping: Shopping | null = null;
  pantry: Pantry | null = null;
  meals: Meals | null = null;
  recipes: RecipeList | null = null;
  private recipesAt = 0;
  private listeners = new Set<Listener>();
  private unsubscribe: (() => unknown) | null = null;
  private subscribing = false;
  private dayTimer: ReturnType<typeof setInterval> | null = null;
  private day = localDate();
  private stopTimer: ReturnType<typeof setTimeout> | null = null;
  private onVisible = () => {
    if (document.visibilityState === 'visible') this.refresh();
  };

  constructor(hass: Hass, entryId?: string) {
    this.hass = hass;
    this.entryId = entryId;
  }

  private msg(type: string, fields: Record<string, unknown> = {}): Record<string, unknown> {
    const m: Record<string, unknown> = { type, ...fields };
    if (this.entryId) m.entry_id = this.entryId;
    return m;
  }

  /** A command; a refusal with code `unavailable` marks the PC as not answering. */
  async call<T>(type: string, fields: Record<string, unknown> = {}): Promise<T> {
    try {
      const result = await this.hass.callWS<T>(this.msg(type, fields));
      return result;
    } catch (err) {
      if (isUnavailable(err) && this.connected) {
        this.connected = false;
        this.emit();
      }
      throw err;
    }
  }

  listen(listener: Listener): () => void {
    this.listeners.add(listener);
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    this.start();
    return () => {
      this.listeners.delete(listener);
      if (!this.listeners.size && !this.stopTimer) {
        // Kept a moment, so switching tabs or views doesn't resubscribe.
        this.stopTimer = setTimeout(() => this.stop(), 10000);
      }
    };
  }

  private emit(): void {
    this.listeners.forEach((l) => l());
  }

  private apply(event: SubscribeEvent): void {
    if (typeof event.connected === 'boolean') this.connected = event.connected;
    if (event.shopping) this.shopping = event.shopping;
    if (event.pantry) this.pantry = event.pantry;
    if (event.meals) this.meals = event.meals;
    this.emit();
  }

  private start(): void {
    if (this.unsubscribe || this.subscribing) return;
    this.subscribing = true;
    this.hass.connection
      .subscribeMessage<SubscribeEvent>((e) => this.apply(e), this.msg('kitchensmith/subscribe'))
      .then(
        (unsub) => {
          this.subscribing = false;
          this.unsubscribe = unsub;
          if (!this.listeners.size) this.stop();
        },
        (err) => {
          this.subscribing = false;
          this.connected = !isUnavailable(err) && this.connected;
          this.emit();
        },
      );
    document.addEventListener('visibilitychange', this.onVisible);
    this.dayTimer = setInterval(() => {
      const now = localDate();
      if (now !== this.day) {
        this.day = now;
        this.refreshMeals();
      }
    }, DAY_CHECK_MS);
  }

  private stop(): void {
    this.stopTimer = null;
    if (this.unsubscribe) {
      try {
        this.unsubscribe();
      } catch (e) {
        // The connection may already be gone.
      }
      this.unsubscribe = null;
    }
    document.removeEventListener('visibilitychange', this.onVisible);
    if (this.dayTimer) clearInterval(this.dayTimer);
    this.dayTimer = null;
  }

  /** Reads everything again (the page came back to the front). */
  refresh(): void {
    this.refreshLists();
    this.refreshMeals();
  }

  refreshLists(): void {
    this.call<Shopping>('kitchensmith/shopping').then(
      (s) => this.apply({ shopping: s, connected: true }),
      () => undefined,
    );
    this.call<Pantry>('kitchensmith/pantry').then(
      (p) => this.apply({ pantry: p, connected: true }),
      () => undefined,
    );
  }

  refreshMeals(): void {
    this.call<Meals>('kitchensmith/meals').then(
      (m) => this.apply({ meals: m, connected: true }),
      () => undefined,
    );
  }

  async loadRecipes(force = false): Promise<RecipeList> {
    if (!force && this.recipes && Date.now() - this.recipesAt < RECIPES_MAX_AGE_MS) return this.recipes;
    const list = await this.call<RecipeList>('kitchensmith/recipes');
    this.recipes = list;
    this.recipesAt = Date.now();
    this.emit();
    return list;
  }

  recipe(id: number, servings?: string | null): Promise<Recipe> {
    const fields: Record<string, unknown> = { recipe_id: id };
    if (servings) fields.servings = servings;
    return this.call<Recipe>('kitchensmith/recipe', fields);
  }

  /** A write; refused at once while the PC isn't answering. Lists refresh by the subscription afterwards. */
  async write<T>(type: string, fields: Record<string, unknown> = {}): Promise<T> {
    if (!this.connected) throw { code: 'unavailable', message: '' };
    const result = await this.call<T>(type, fields);
    return result;
  }
}

const stores = new WeakMap<object, Map<string, KsStore>>();

/** The shared store for this Home Assistant connection and entry. */
export function storeFor(hass: Hass, entryId?: string): KsStore {
  let byEntry = stores.get(hass.connection);
  if (!byEntry) {
    byEntry = new Map();
    stores.set(hass.connection, byEntry);
  }
  const key = entryId || '';
  let store = byEntry.get(key);
  if (!store) {
    store = new KsStore(hass, entryId);
    byEntry.set(key, store);
  }
  store.hass = hass;
  return store;
}
