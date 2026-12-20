"""KitchenSmith: the household's meals, recipes, shopping list and pantry from the KitchenSmith PC."""

from __future__ import annotations

from homeassistant.const import CONF_HOST, CONF_PORT, Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.typing import ConfigType

from .api import CannotConnect, InvalidAuth, KitchenSmithApi, KitchenSmithError, NotMainPc
from .const import CONF_KEY, DOMAIN
from .coordinator import KitchenSmithConfigEntry, KitchenSmithRuntime, ListsCoordinator, MealsCoordinator, loaded_entries
from .panel import async_register_frontend, async_unregister_frontend
from .services import async_setup_services
from .views import PhotoView
from .websocket import async_setup_websocket

PLATFORMS = [
    Platform.BINARY_SENSOR,
    Platform.CALENDAR,
    Platform.IMAGE,
    Platform.SENSOR,
    Platform.TODO,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Once, whatever the entries: the actions, the websocket commands and the photo proxy."""
    async_setup_services(hass)
    async_setup_websocket(hass)
    hass.http.register_view(PhotoView())
    return True


async def async_setup_entry(hass: HomeAssistant, entry: KitchenSmithConfigEntry) -> bool:
    api = KitchenSmithApi(
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
        entry.data[CONF_PORT],
        entry.data[CONF_KEY],
    )
    try:
        info = await api.info()
    except InvalidAuth as err:
        raise ConfigEntryAuthFailed(str(err)) from err
    except (CannotConnect, NotMainPc) as err:
        # The PC may be off, or another PC may be the main one now: mDNS discovery moves the entry when it is seen.
        raise ConfigEntryNotReady(str(err)) from err
    except KitchenSmithError as err:
        raise ConfigEntryNotReady(str(err)) from err

    meals = MealsCoordinator(hass, entry, api)
    lists = ListsCoordinator(hass, entry, api)
    await meals.async_config_entry_first_refresh()
    await lists.async_config_entry_first_refresh()
    entry.runtime_data = KitchenSmithRuntime(api=api, info=info, meals=meals, lists=lists)

    # Roll over to the new day just after midnight, whatever the 5-minute poll is doing.
    async def _new_day(_now) -> None:
        await meals.async_refresh()

    entry.async_on_unload(async_track_time_change(hass, _new_day, hour=0, minute=0, second=5))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await async_register_frontend(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: KitchenSmithConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        others = [
            e
            for e in loaded_entries(hass)
            if e.entry_id != entry.entry_id
        ]
        if not others:
            async_unregister_frontend(hass)
    return unloaded
