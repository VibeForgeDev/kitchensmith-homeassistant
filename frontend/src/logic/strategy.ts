export interface DashboardView {
  title: string;
  path: string;
  icon: string;
  panel: boolean;
  cards: Array<Record<string, unknown>>;
}

export interface Dashboard {
  title: string;
  views: DashboardView[];
}

export interface StrategyConfig {
  type: string;
  entry_id?: string;
}

/**
 * The whole KitchenSmith dashboard in one step (spec 3.3): `strategy: {type: custom:kitchensmith}`. Today, Meals,
 * Recipes, Shopping and Pantry, each a panel view holding one card. "Take control" turns it into ordinary YAML.
 */
export function generateDashboard(config: StrategyConfig): Dashboard {
  const entry = config && config.entry_id ? { entry_id: config.entry_id } : {};
  const view = (title: string, path: string, icon: string, card: Record<string, unknown>): DashboardView => ({
    title,
    path,
    icon,
    panel: true,
    cards: [{ ...card, ...entry }],
  });
  return {
    title: 'KitchenSmith',
    views: [
      view('Today', 'today', 'mdi:silverware-fork-knife', { type: 'custom:kitchensmith-today-card' }),
      view('Meals', 'meals', 'mdi:calendar-month', { type: 'custom:kitchensmith-meals-card', days_back: 2, days_ahead: 7 }),
      view('Recipes', 'recipes', 'mdi:book-open-variant', { type: 'custom:kitchensmith-recipes-card' }),
      view('Shopping', 'shopping', 'mdi:cart', { type: 'custom:kitchensmith-shopping-card' }),
      view('Pantry', 'pantry', 'mdi:fridge', { type: 'custom:kitchensmith-pantry-card', show: 'all' }),
    ],
  };
}

