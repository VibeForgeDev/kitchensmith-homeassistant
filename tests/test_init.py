"""Loading, unloading, the panel, and what happens when the PC refuses."""

from custom_components.kitchensmith.const import DOMAIN, ISSUE_NOT_MAIN_PC
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .conftest import KEY


async def test_it_loads_adds_the_panel_and_unloads(hass: HomeAssistant, loaded):
    assert loaded.state is ConfigEntryState.LOADED
    panels = hass.data["frontend_panels"]
    assert "kitchensmith" in panels
    assert panels["kitchensmith"].sidebar_title == "KitchenSmith"
    assert hass.states.get("calendar.kitchensmith_meals") is not None
    assert hass.services.has_service(DOMAIN, "add_to_shopping")

    assert await hass.config_entries.async_unload(loaded.entry_id)
    await hass.async_block_till_done()
    assert loaded.state is ConfigEntryState.NOT_LOADED
    assert "kitchensmith" not in hass.data["frontend_panels"]

    assert await hass.config_entries.async_setup(loaded.entry_id)
    await hass.async_block_till_done()
    assert "kitchensmith" in hass.data["frontend_panels"]


async def test_a_pc_that_is_off_is_retried(hass: HomeAssistant, fake_pc, entry):
    fake_pc.up = False
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.SETUP_RETRY


async def test_a_changed_key_asks_for_the_new_one(hass: HomeAssistant, fake_pc, entry):
    fake_pc.key = "e" * 32
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.SETUP_ERROR
    flows = hass.config_entries.flow.async_progress()
    assert [f["context"]["source"] for f in flows] == ["reauth"]


async def test_a_pc_that_stops_being_main_raises_a_repair_notice(hass: HomeAssistant, fake_pc, loaded, freezer):
    from datetime import timedelta

    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    fake_pc.main = False
    freezer.tick(timedelta(seconds=31))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"{ISSUE_NOT_MAIN_PC}_{loaded.entry_id}")
    assert issue is not None
    assert hass.states.get("binary_sensor.kitchensmith_connected").state == "off"
    assert hass.states.get("todo.kitchensmith_shopping").state == "unavailable"

    fake_pc.main = True
    freezer.tick(timedelta(seconds=31))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"{ISSUE_NOT_MAIN_PC}_{loaded.entry_id}") is None
    assert hass.states.get("binary_sensor.kitchensmith_connected").state == "on"


async def test_the_key_is_never_in_the_log(hass: HomeAssistant, fake_pc, entry, caplog):
    fake_pc.up = False
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert KEY not in caplog.text
