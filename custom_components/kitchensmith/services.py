"""Actions for automations: add to the shopping list, add to the pantry, mark a pantry item out."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .api import KitchenSmithError
from .const import DOMAIN
from .coordinator import KitchenSmithConfigEntry, loaded_entries

ATTR_ENTRY = "config_entry_id"

_NAME = vol.All(cv.string, vol.Strip, vol.Length(min=1, max=200))
_TEXT = vol.Any(None, vol.All(cv.string, vol.Length(max=500)))

ADD_TO_SHOPPING = vol.Schema(
    {
        vol.Optional(ATTR_ENTRY): cv.string,
        vol.Required("name"): _NAME,
        vol.Optional("amount"): vol.Any(None, vol.All(cv.string, vol.Length(max=50))),
        vol.Optional("unit"): vol.Any(None, vol.All(cv.string, vol.Length(max=50))),
        vol.Optional("note"): _TEXT,
    }
)
ADD_TO_PANTRY = vol.Schema(
    {
        vol.Optional(ATTR_ENTRY): cv.string,
        vol.Required("name"): _NAME,
        vol.Optional("aisle"): vol.Any(None, vol.All(cv.string, vol.Length(max=100))),
    }
)
MARK_PANTRY_OUT = vol.Schema({vol.Optional(ATTR_ENTRY): cv.string, vol.Required("name"): _NAME})


def entry_for(hass: HomeAssistant, entry_id: str | None) -> KitchenSmithConfigEntry:
    entries = loaded_entries(hass)
    if entry_id:
        entries = [e for e in entries if e.entry_id == entry_id]
    if not entries:
        raise ServiceValidationError("KitchenSmith isn't set up in Home Assistant, or its PC isn't loaded.")
    return entries[0]


async def _run(entry: KitchenSmithConfigEntry, call) -> Any:
    try:
        return await call
    except KitchenSmithError as err:
        raise HomeAssistantError(str(err)) from err
    finally:
        await entry.runtime_data.lists.async_refresh()


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    async def add_to_shopping(call: ServiceCall) -> dict[str, Any]:
        entry = entry_for(hass, call.data.get(ATTR_ENTRY))
        fields = {
            "name": call.data["name"],
            "amount": call.data.get("amount") or None,
            "unit": call.data.get("unit") or None,
            "source": call.data.get("note") or None,
        }
        result = await _run(entry, entry.runtime_data.api.shopping_add(fields))
        return {"status": result.get("status")}

    async def add_to_pantry(call: ServiceCall) -> dict[str, Any]:
        entry = entry_for(hass, call.data.get(ATTR_ENTRY))
        fields = {"name": call.data["name"], "aisle": call.data.get("aisle") or None}
        result = await _run(entry, entry.runtime_data.api.pantry_add(fields))
        return {"status": result.get("status")}

    async def mark_pantry_out(call: ServiceCall) -> None:
        entry = entry_for(hass, call.data.get(ATTR_ENTRY))
        wanted = call.data["name"].casefold()
        data = entry.runtime_data.lists.data
        items = (data.pantry if data else {}).get("items") or []
        item = next((i for i in items if str(i.get("name", "")).casefold() == wanted), None)
        if item is None:
            raise ServiceValidationError(f"There is no \"{call.data['name']}\" in the pantry.")
        await _run(entry, entry.runtime_data.api.pantry_update(item["id"], {"on_hand": False}))


    hass.services.async_register(
        DOMAIN, "add_to_shopping", add_to_shopping, schema=ADD_TO_SHOPPING, supports_response=SupportsResponse.OPTIONAL
    )
    hass.services.async_register(
        DOMAIN, "add_to_pantry", add_to_pantry, schema=ADD_TO_PANTRY, supports_response=SupportsResponse.OPTIONAL
    )
    hass.services.async_register(DOMAIN, "mark_pantry_out", mark_pantry_out, schema=MARK_PANTRY_OUT)
