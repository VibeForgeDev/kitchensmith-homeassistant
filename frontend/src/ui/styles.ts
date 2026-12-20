import { css } from 'lit';

// Home Assistant's theme for text and surfaces (light and dark), KitchenSmith's colours (DESIGN.md) for accents only.
// Safari 15: no CSS nesting, no has-selector, no container queries, no dynamic viewport units.
export const baseStyles = css`
  :host {
    --ks-accent: #1c7a4d;
    --ks-accent-tint: rgba(28, 122, 77, 0.12);
    --ks-danger: #b3261e;
    --ks-breakfast: #4c7a3c;
    --ks-lunch: #3c6690;
    --ks-dinner: #a86a2c;
    --ks-text: var(--primary-text-color, #16211b);
    --ks-muted: var(--secondary-text-color, #5c6b62);
    --ks-surface: var(--card-background-color, #ffffff);
    --ks-page: var(--primary-background-color, #f4f7f5);
    --ks-line: var(--divider-color, #e2e8e3);
    font-family: var(--paper-font-body1_-_font-family, -apple-system, 'Segoe UI', Roboto, sans-serif);
    font-size: 15px;
    line-height: 1.35;
    color: var(--ks-text);
    -webkit-text-size-adjust: 100%;
  }
  :host([dark]) {
    --ks-accent: #4cb884;
    --ks-accent-tint: rgba(76, 184, 132, 0.16);
    --ks-danger: #f2867e;
    --ks-breakfast: #8cc078;
    --ks-lunch: #84aedb;
    --ks-dinner: #e0a668;
  }
  * {
    box-sizing: border-box;
  }
  button {
    font: inherit;
    color: inherit;
    min-height: 44px;
    min-width: 44px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--ks-line);
    background: var(--ks-surface);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button.primary {
    background: var(--ks-accent);
    border-color: var(--ks-accent);
    color: #fff;
    font-weight: 600;
  }
  button.danger {
    color: var(--ks-danger);
    border-color: var(--ks-danger);
  }
  button.plain {
    border-color: transparent;
    background: transparent;
  }
  button.link {
    border: none;
    background: transparent;
    color: var(--ks-accent);
    padding: 0 8px;
    text-align: left;
  }
  button[disabled] {
    opacity: 0.45;
    cursor: default;
  }
  input,
  select {
    font: inherit;
    color: var(--ks-text);
    background: var(--ks-surface);
    border: 1px solid var(--ks-line);
    border-radius: 8px;
    min-height: 44px;
    padding: 0 10px;
    min-width: 0;
  }
  input[type='checkbox'] {
    min-height: 0;
    width: 22px;
    height: 22px;
    accent-color: var(--ks-accent);
  }
  .muted {
    color: var(--ks-muted);
  }
  .group-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ks-muted);
    padding: 10px 12px 2px;
  }
  .bar {
    background: var(--ks-danger);
    color: #fff;
    padding: 8px 12px;
    font-size: 14px;
  }
  .toast {
    position: fixed;
    left: 50%;
    bottom: 16px;
    transform: translateX(-50%);
    max-width: 90vw;
    background: #323232;
    color: #fff;
    padding: 10px 16px;
    border-radius: 8px;
    z-index: 20;
    animation: ks-fade 0.2s ease-out;
  }
  @keyframes ks-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  .empty {
    padding: 24px 12px;
    color: var(--ks-muted);
  }
  .thumb {
    flex: none;
    display: inline-block;
    width: 40px;
    height: 40px;
    border-radius: 6px;
    overflow: hidden;
    background: var(--ks-line);
  }
  .thumb img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
