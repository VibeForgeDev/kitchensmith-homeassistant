// Sentences the screens show; KitchenSmith's own wording.

export const NOT_ANSWERING = "KitchenSmith PC isn't answering. Showing what it last sent.";
export const NOT_ANSWERING_WRITE = "KitchenSmith PC isn't answering, so nothing was changed. Try again when it's back.";
export const NO_DATA_YET = 'Nothing to show until the KitchenSmith PC answers.';
export const NOT_SET_UP = "KitchenSmith isn't set up in Home Assistant.";
export const ALREADY_IN_KITCHEN = 'Already in my kitchen';
export const OTHER_AISLE = 'Other';
export const UNCATEGORIZED = 'Uncategorized';
export const NOTHING_PLANNED = 'Nothing planned';

export interface WsError {
  code?: string;
  message?: string;
}

/** The sentence for a refused command, from its code (docs/WEBSOCKET.md). */
export function errorMessage(err: unknown): string {
  const e = (err || {}) as WsError;
  if (e.code === 'unavailable') return NOT_ANSWERING_WRITE;
  if (e.code === 'not_loaded') return NOT_SET_UP;
  if (e.message) return e.message;
  return 'Something went wrong. Try again.';
}

export function isUnavailable(err: unknown): boolean {
  const e = (err || {}) as WsError;
  return e.code === 'unavailable';
}

export function amountText(amount: string | null, unit: string | null): string {
  return [amount, unit].filter((v) => v && v.trim()).join(' ');
}
