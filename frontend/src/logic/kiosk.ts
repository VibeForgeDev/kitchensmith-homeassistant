/** The panel's kiosk option: `?kiosk` (any value but "0" or "false") in the page's address. */
export function isKiosk(search: string): boolean {
  const q = search.charAt(0) === '?' ? search.slice(1) : search;
  for (const part of q.split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const key = decodeURIComponent(eq < 0 ? part : part.slice(0, eq)).toLowerCase();
    if (key !== 'kiosk') continue;
    const value = eq < 0 ? '' : decodeURIComponent(part.slice(eq + 1)).toLowerCase();
    return value !== '0' && value !== 'false';
  }
  return false;
}

/**
 * Home Assistant keeps the sidebar's dock per browser, so kiosk mode's "always hidden" would outlast it. The panel notes
 * that it hid the sidebar and, opened later without `?kiosk` in that browser, docks it again (once).
 */
export function sidebarChange(kiosk: boolean, hidByKiosk: boolean): { dock: 'always_hidden' | 'docked' | null; hidByKiosk: boolean } {
  if (kiosk) return { dock: 'always_hidden', hidByKiosk: true };
  if (hidByKiosk) return { dock: 'docked', hidByKiosk: false };
  return { dock: null, hidByKiosk: false };
}
