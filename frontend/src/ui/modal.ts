import { LitElement, css, html } from 'lit';
import { baseStyles } from './styles';
import { define } from './define';

/** A small dialog drawn in the page (Safari 15 has no dialog element). Fires `close` on the backdrop or Escape. */
export class KsModal extends LitElement {
  static properties = { heading: { type: String } };
  declare heading: string;

  static styles = [
    baseStyles,
    css`
      .backdrop {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 30;
        animation: ks-fade 0.15s ease-out;
        padding: 12px;
      }
      .box {
        background: var(--ks-surface);
        color: var(--ks-text);
        border-radius: 12px;
        width: 420px;
        max-width: 100%;
        max-height: 100%;
        overflow: auto;
        padding: 16px;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
      }
      h2 {
        margin: 0 0 12px;
        font-size: 18px;
      }
    `,
  ];

  constructor() {
    super();
    this.heading = '';
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('keydown', this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.onKey);
  }

  close(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }

  render() {
    return html`<div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this.close()}>
      <div class="box" role="dialog" aria-modal="true" aria-label=${this.heading}>
        ${this.heading ? html`<h2>${this.heading}</h2>` : ''}
        <slot></slot>
      </div>
    </div>`;
  }
}

define('ks-modal', KsModal);

/** The modals' form layout, shared by the screens that put forms in them. */
export const formStyles = css`
  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .form label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 13px;
    color: var(--ks-muted);
  }
  .form label.check {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    font-size: 15px;
    color: var(--ks-text);
  }
  .form .row {
    display: flex;
    gap: 8px;
  }
  .form .row > * {
    flex: 1;
  }
  .actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    flex-wrap: wrap;
    margin-top: 6px;
  }
  .actions .left {
    margin-right: auto;
  }
  .error {
    color: var(--ks-danger);
    font-size: 14px;
  }
`;
