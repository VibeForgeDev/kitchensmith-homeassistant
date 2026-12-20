// The shapes of docs/WEBSOCKET.md.

export interface Ingredient {
  section: string | null;
  name: string;
  amount: string | null;
  unit: string | null;
  text: string;
  notes: string[];
}

export interface Recipe {
  id: number;
  recipe_uuid?: string;
  name: string;
  category: string | null;
  subcategory: string | null;
  rating: number | null;
  tags: string[];
  cookbook: string | null;
  author: string | null;
  source_url: string | null;
  servings: string | null;
  servings_unit: string | null;
  can_scale: boolean;
  oven: string | null;
  notes: string[];
  ingredients: Ingredient[];
  steps: string[];
  has_photo: boolean;
  photo?: string;
  thumb?: string;
}

export interface PlannedRecipe extends Recipe {
  meal_id: number;
  planned_servings: string | null;
}

export interface Slot {
  slot: string;
  names: string;
  recipes: PlannedRecipe[];
}

export interface Day {
  date: string;
  weekday: string;
  is_today: boolean;
  slots: Slot[];
}

export interface Meals {
  from: string | null;
  to: string | null;
  today: string;
  days: Day[];
}

export interface RecipeSummary {
  id: number;
  name: string;
  category: string | null;
  subcategory: string | null;
  /** A signed thumbnail URL; 404 when the recipe has no photo. */
  thumb?: string;
}

export interface RecipeList {
  count: number;
  categories: string[];
  recipes: RecipeSummary[];
}

export interface ShoppingItem {
  id: number;
  name: string;
  amount: string | null;
  unit: string | null;
  aisle: string | null;
  in_pantry: boolean;
  checked: boolean;
  source: string | null;
}

export interface Shopping {
  version: string;
  items: ShoppingItem[];
}

export interface PantryItem {
  id: number;
  name: string;
  aisle: string | null;
  on_hand: boolean;
  added_on: string | null;
  exact_match: boolean;
}

export interface Pantry {
  version: string;
  items: PantryItem[];
}

export interface Info {
  name: string;
  app: string;
  connected: boolean;
  entry_id: string;
}

export interface SubscribeEvent {
  connected?: boolean;
  shopping?: Shopping;
  pantry?: Pantry;
  meals?: Meals;
}

/** The part of Home Assistant's `hass` object the panel and cards use. */
export interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  connection: {
    subscribeMessage<T>(callback: (event: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void>;
  };
  themes?: { darkMode?: boolean };
}
