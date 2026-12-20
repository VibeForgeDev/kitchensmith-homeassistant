"""The KitchenSmith panel in the sidebar, and the cards and dashboard strategy, from one bundled script."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback
from homeassistant.loader import async_get_integration

from .const import DOMAIN, NAME, PANEL_ELEMENT, PANEL_ICON, PANEL_URL_PATH, STATIC_URL

_STATIC_DONE = f"{DOMAIN}_static_registered"
_PANEL_DONE = f"{DOMAIN}_panel_registered"
BUNDLE = "kitchensmith.js"


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Serves the bundle, loads it on every page (for the cards) and adds the panel. Safe to call again."""
    integration = await async_get_integration(hass, DOMAIN)
    url = f"{STATIC_URL}/{BUNDLE}?v={integration.version}"
    if not hass.data.get(_STATIC_DONE):
        folder = Path(__file__).parent / "frontend"
        await hass.http.async_register_static_paths([StaticPathConfig(STATIC_URL, str(folder), False)])
        frontend.add_extra_js_url(hass, url)
        hass.data[_STATIC_DONE] = True
    if not hass.data.get(_PANEL_DONE):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL_PATH,
            webcomponent_name=PANEL_ELEMENT,
            sidebar_title=NAME,
            sidebar_icon=PANEL_ICON,
            module_url=url,
            require_admin=False,
            config={},
        )
        hass.data[_PANEL_DONE] = True


@callback
def async_unregister_frontend(hass: HomeAssistant) -> None:
    """Takes the panel away when no KitchenSmith PC is loaded. The bundle stays served (its cards then say so)."""
    if hass.data.pop(_PANEL_DONE, False):
        frontend.async_remove_panel(hass, PANEL_URL_PATH)
