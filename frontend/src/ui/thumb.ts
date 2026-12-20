import { html, nothing } from 'lit';

/**
 * A recipe's photo tile: the thumbnail when there is one, else a plain tile. The recipe list signs a thumbnail URL for
 * every recipe (the PC doesn't say which have a photo), so an image that fails to load hides and leaves the tile.
 */
export function thumb(url: string | undefined) {
  return html`<span class="thumb" aria-hidden="true"
    >${url
      ? html`<img src=${url} alt="" loading="lazy" @error=${(e: Event) => ((e.target as HTMLElement).style.visibility = 'hidden')} />`
      : nothing}</span
  >`;
}
