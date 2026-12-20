import { define } from './define';
import { generateDashboard, type StrategyConfig } from '../logic/strategy';

export { generateDashboard };

export class KitchenSmithDashboardStrategy extends HTMLElement {
  static async generate(config: StrategyConfig, _hass: unknown) {
    return generateDashboard(config);
  }
}

export function registerStrategy(): void {
  define('ll-strategy-dashboard-kitchensmith', KitchenSmithDashboardStrategy);
}
