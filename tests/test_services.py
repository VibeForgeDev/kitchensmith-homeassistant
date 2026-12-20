"""The actions for automations."""

import pytest

from custom_components.kitchensmith.const import DOMAIN
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError


async def test_add_to_shopping_and_pantry(hass: HomeAssistant, loaded, fake_pc):
    result = await hass.services.async_call(
        DOMAIN, "add_to_shopping", {"name": "Milk", "amount": "1", "unit": "gal"}, blocking=True, return_response=True
    )
    assert result == {"status": "merged"}
    await hass.services.async_call(DOMAIN, "add_to_shopping", {"name": "Bread", "note": "Toast"}, blocking=True)
    assert {k: fake_pc.shopping[-1][k] for k in ("name", "source")} == {"name": "Bread", "source": "Toast"}
    result = await hass.services.async_call(
        DOMAIN, "add_to_pantry", {"name": "Rice", "aisle": "Grains"}, blocking=True, return_response=True
    )
    assert result == {"status": "added"}
    assert hass.states.get("sensor.kitchensmith_shopping_to_buy").state == "2"


async def test_mark_pantry_out_by_name(hass: HomeAssistant, loaded, fake_pc):
    await hass.services.async_call(DOMAIN, "mark_pantry_out", {"name": "FLOUR"}, blocking=True)
    assert fake_pc.pantry[0]["on_hand"] is False
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "mark_pantry_out", {"name": "Saffron"}, blocking=True)


async def test_a_refusal_is_an_error(hass: HomeAssistant, loaded, fake_pc):
    fake_pc.up = False
    with pytest.raises(HomeAssistantError, match="isn't answering"):
        await hass.services.async_call(DOMAIN, "add_to_shopping", {"name": "Milk"}, blocking=True)
    with pytest.raises(Exception):
        await hass.services.async_call(DOMAIN, "add_to_shopping", {"name": ""}, blocking=True)


async def test_no_kitchensmith_loaded(hass: HomeAssistant, loaded):
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "add_to_shopping", {"name": "Milk", "config_entry_id": "nope"}, blocking=True)
