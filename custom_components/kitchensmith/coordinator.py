"""Polling the PC: meals every 5 minutes, the shopping list and pantry every 30 seconds."""

from __future__ import annotations

from dataclasses import dataclass, field
import logging
import time
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import CannotConnect, InvalidAuth, KitchenSmithApi, KitchenSmithError, NotMainPc
from .const import DOMAIN, ISSUE_NOT_MAIN_PC, LISTS_INTERVAL, MEALS_INTERVAL, RECIPES_CACHE_SECONDS

_LOGGER = logging.getLogger(__name__)

type KitchenSmithConfigEntry = ConfigEntry[KitchenSmithRuntime]


def loaded_entries(hass: HomeAssistant) -> list[KitchenSmithConfigEntry]:
    """The KitchenSmith entries that are set up and running, oldest first."""
    return [e for e in hass.config_entries.async_entries(DOMAIN) if e.state is ConfigEntryState.LOADED]


@dataclass
class KitchenSmithRuntime:
    """What one connected PC needs while it is loaded."""

    api: KitchenSmithApi
    info: dict[str, Any]
    meals: MealsCoordinator
    lists: ListsCoordinator
    _recipes: tuple[float, dict[str, Any]] | None = field(default=None, repr=False)

    @property
    def connected(self) -> bool:
        return self.lists.last_update_success and self.meals.last_update_success

    async def recipes(self) -> dict[str, Any]:
        """The recipe list (names and categories only), kept for a minute."""
        now = time.monotonic()
        if self._recipes is not None and now - self._recipes[0] < RECIPES_CACHE_SECONDS:
            return self._recipes[1]
        data = await self.api.recipes()
        self._recipes = (now, data)
        return data


async def guarded(hass: HomeAssistant, entry: ConfigEntry, call) -> Any:
    """Runs one call to the PC, turning its refusals into Home Assistant's, and keeps the repair notice current."""
    issue_id = f"{ISSUE_NOT_MAIN_PC}_{entry.entry_id}"
    try:
        result = await call()
    except InvalidAuth as err:
        raise ConfigEntryAuthFailed(str(err)) from err
    except NotMainPc as err:
        ir.async_create_issue(
            hass,
            DOMAIN,
            issue_id,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_NOT_MAIN_PC,
            translation_placeholders={"host": entry.data.get("host", "")},
        )
        raise UpdateFailed(str(err)) from err
    except CannotConnect as err:
        raise UpdateFailed(str(err)) from err
    except KitchenSmithError as err:
        raise UpdateFailed(str(err)) from err
    ir.async_delete_issue(hass, DOMAIN, issue_id)
    return result


class MealsCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """The default window: the 2 days before today to the 7 after."""

    config_entry: ConfigEntry

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: KitchenSmithApi) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} meals",
            update_interval=MEALS_INTERVAL,
            always_update=False,
        )
        self.api = api

    async def _async_update_data(self) -> dict[str, Any]:
        return await guarded(self.hass, self.config_entry, self.api.meals)


@dataclass(frozen=True)
class Lists:
    shopping: dict[str, Any]
    pantry: dict[str, Any]


class ListsCoordinator(DataUpdateCoordinator[Lists]):
    """The shopping list and the pantry, each with the PC's content-hash version."""

    config_entry: ConfigEntry

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: KitchenSmithApi) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} lists",
            update_interval=LISTS_INTERVAL,
            always_update=False,
        )
        self.api = api

    async def _async_update_data(self) -> Lists:
        async def both() -> Lists:
            shopping = await self.api.shopping()
            pantry = await self.api.pantry()
            return Lists(shopping=shopping, pantry=pantry)

        return await guarded(self.hass, self.config_entry, both)
