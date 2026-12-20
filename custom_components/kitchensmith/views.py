"""Recipe photos for the panel and cards, fetched from the PC by Home Assistant (the PC's key never reaches a browser)."""

from __future__ import annotations

from http import HTTPStatus

from aiohttp import web

from homeassistant.components.http import HomeAssistantView
from homeassistant.helpers.http import KEY_HASS

from .api import KitchenSmithError, NotFound
from .const import DOMAIN, PHOTO_URL


class PhotoView(HomeAssistantView):
    """/api/kitchensmith/photo/{entry_id}/{recipe_id}[/thumb], for signed-in users or a signed URL."""

    url = PHOTO_URL + "/{entry_id}/{recipe_id}"
    extra_urls = [PHOTO_URL + "/{entry_id}/{recipe_id}/{size}"]
    name = "api:kitchensmith:photo"
    requires_auth = True

    async def get(self, request: web.Request, entry_id: str, recipe_id: str, size: str | None = None) -> web.Response:
        hass = request.app[KEY_HASS]
        if not recipe_id.isdigit() or len(recipe_id) > 18 or size not in (None, "thumb"):
            return web.Response(status=HTTPStatus.NOT_FOUND)
        entry = hass.config_entries.async_get_entry(entry_id)
        runtime = getattr(entry, "runtime_data", None) if entry is not None and entry.domain == DOMAIN else None
        if runtime is None:
            return web.Response(status=HTTPStatus.NOT_FOUND)
        try:
            body = await runtime.api.photo(int(recipe_id), thumb=size == "thumb")
        except NotFound:
            # Kept a while, so a recipe list scrolled again doesn't ask the PC for every missing photo.
            return web.Response(status=HTTPStatus.NOT_FOUND, headers={"Cache-Control": "private, max-age=600"})
        except KitchenSmithError:
            return web.Response(status=HTTPStatus.BAD_GATEWAY)
        return web.Response(
            body=body,
            content_type="image/jpeg",
            headers={"Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff"},
        )
