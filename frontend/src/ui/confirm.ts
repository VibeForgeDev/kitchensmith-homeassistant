import { html, nothing } from 'lit';
import './modal';

export interface Confirmation {
  heading: string;
  text: string;
  action: string;
  run: () => void;
}

/** A confirm dialog for removals (spec Q3: each removal asks first). */
export function renderConfirm(c: Confirmation | null, close: () => void) {
  if (!c) return nothing;
  return html`<ks-modal .heading=${c.heading} @close=${close}>
    <p style="margin:0 0 12px">${c.text}</p>
    <div class="actions">
      <button @click=${close}>Cancel</button>
      <button
        class="primary"
        style="background:var(--ks-danger);border-color:var(--ks-danger)"
        @click=${() => {
          close();
          c.run();
        }}
      >
        ${c.action}
      </button>
    </div>
  </ks-modal>`;
}
