import { isKiosk } from './kiosk';

/** The KitchenSmith panel's address in Home Assistant (the integration's PANEL_URL_PATH). */
export const PANEL_PATH = '/kitchensmith';

export type PanelTab = 'meals' | 'recipes' | 'shopping' | 'pantry';
const PANEL_TABS: PanelTab[] = ['meals', 'recipes', 'shopping', 'pantry'];

function params(search: string): string[] {
  const q = search.charAt(0) === '?' ? search.slice(1) : search;
  return q.split('&').filter((p) => p !== '');
}

function keyOf(part: string): string {
  const eq = part.indexOf('=');
  return decodeURIComponent(eq < 0 ? part : part.slice(0, eq)).toLowerCase();
}

/** The panel's address opened on [tab], keeping kiosk mode when the page it is opened from has `?kiosk`. */
export function panelTabUrl(tab: PanelTab, fromSearch: string): string {
  return PANEL_PATH + '?tab=' + tab + (isKiosk(fromSearch) ? '&kiosk' : '');
}

/** The tab `?tab=` asks for, or null when there is none or it names no tab. */
export function tabFromSearch(search: string): PanelTab | null {
  for (const part of params(search)) {
    if (keyOf(part) !== 'tab') continue;
    const eq = part.indexOf('=');
    const value = eq < 0 ? '' : decodeURIComponent(part.slice(eq + 1)).toLowerCase();
    return PANEL_TABS.indexOf(value as PanelTab) >= 0 ? (value as PanelTab) : null;
  }
  return null;
}

/** The address's query without `tab=`, so a reload keeps the tab the user picked afterwards; "" when nothing is left. */
export function withoutTab(search: string): string {
  const rest = params(search).filter((p) => keyOf(p) !== 'tab');
  return rest.length ? '?' + rest.join('&') : '';
}
