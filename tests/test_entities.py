"""The entities: calendar, to-do (Assist's shopping list), sensors, dinner photo, connected."""

from datetime import datetime, timedelta

from homeassistant.components.todo import DOMAIN as TODO
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .conftest import TODAY


async def test_the_calendar_lists_each_planned_slot(hass: HomeAssistant, loaded, hass_client):
    state = hass.states.get("calendar.kitchensmith_meals")
    # Noon on the 19th in Chicago: the next meal is dinner at 18:00.
    assert state.attributes["message"] == "Dinner: Roast Chicken, Green Beans"
    zone = dt_util.get_default_time_zone()
    events = await hass.services.async_call(
        "calendar",
        "get_events",
        {"entity_id": "calendar.kitchensmith_meals", "start_date_time": datetime(2026, 12, 17, tzinfo=zone),
         "end_date_time": datetime(2026, 12, 21, tzinfo=zone)},
        blocking=True,
        return_response=True,
    )
    found = events["calendar.kitchensmith_meals"]["events"]
    assert [e["summary"] for e in found] == [
        "Dinner: Tomato Soup",
        "Breakfast: Pancakes",
        "Dinner: Roast Chicken, Green Beans",
        "Lunch: Tomato Soup",
    ]
    assert found[2]["start"].startswith("2026-12-19T18:00:00")


async def test_the_calendar_asks_the_pc_beyond_the_window(hass: HomeAssistant, loaded, fake_pc):
    zone = dt_util.get_default_time_zone()
    events = await hass.services.async_call(
        "calendar",
        "get_events",
        {"entity_id": "calendar.kitchensmith_meals", "start_date_time": datetime(2026, 12, 1, tzinfo=zone),
         "end_date_time": datetime(2027, 1, 31, tzinfo=zone)},
        blocking=True,
        return_response=True,
    )
    summaries = [e["summary"] for e in events["calendar.kitchensmith_meals"]["events"]]
    assert "Dinner: Roast Chicken" in summaries  # the 8th of January, outside the 10 days
    meal_calls = [c for c in fake_pc.calls if c[1] == "/meals"]
    assert len(meal_calls) >= 3


async def test_the_sensors(hass: HomeAssistant, loaded):
    today = hass.states.get("sensor.kitchensmith_today")
    assert today.state == "Roast Chicken, Green Beans"
    assert today.attributes["breakfast"] == "Pancakes"
    assert today.attributes["lunch"] is None
    assert today.attributes["date"] == TODAY.isoformat()
    tomorrow = hass.states.get("sensor.kitchensmith_tomorrow")
    assert tomorrow.state == "Nothing planned"
    assert tomorrow.attributes["lunch"] == "Tomato Soup"
    assert hass.states.get("sensor.kitchensmith_shopping_to_buy").state == "1"
    assert hass.states.get("binary_sensor.kitchensmith_connected").state == "on"


async def test_tonights_dinner_photo(hass: HomeAssistant, loaded, hass_client):
    state = hass.states.get("image.kitchensmith_dinner")
    assert state is not None
    client = await hass_client()
    resp = await client.get(f"/api/image_proxy/image.kitchensmith_dinner")
    assert resp.status == 200
    assert await resp.read() == b"\xff\xd8photo"


async def test_the_shopping_list_is_a_todo_list(hass: HomeAssistant, loaded, fake_pc):
    state = hass.states.get("todo.kitchensmith_shopping")
    assert state.state == "2"  # needs action: Onions and Flour
    items = await hass.services.async_call(
        TODO, "get_items", {"entity_id": "todo.kitchensmith_shopping"}, blocking=True, return_response=True
    )
    listed = items["todo.kitchensmith_shopping"]["items"]
    assert [(i["summary"], i["status"]) for i in listed] == [
        ("Onions (2)", "needs_action"),
        ("Milk (1 gal)", "completed"),
        ("Flour (2 tbsp)", "needs_action"),
    ]
    assert listed[0]["description"] == "Chili"

    # Assist: "add eggs to the KitchenSmith shopping list".
    await hass.services.async_call(TODO, "add_item", {"entity_id": "todo.kitchensmith_shopping", "item": "eggs"}, blocking=True)
    assert fake_pc.shopping[-1]["name"] == "eggs"
    await hass.services.async_call(
        TODO, "add_item", {"entity_id": "todo.kitchensmith_shopping", "item": "Butter (1 lb)", "description": "Cookies"}, blocking=True
    )
    assert {k: fake_pc.shopping[-1][k] for k in ("name", "amount", "unit", "source")} == {
        "name": "Butter", "amount": "1", "unit": "lb", "source": "Cookies"}

    # Check off, rename keeping the amount, change the From.
    await hass.services.async_call(
        TODO, "update_item", {"entity_id": "todo.kitchensmith_shopping", "item": "Onions (2)", "status": "completed"}, blocking=True
    )
    assert fake_pc.calls[-3][2] == {"checked": True}
    await hass.services.async_call(
        TODO, "update_item", {"entity_id": "todo.kitchensmith_shopping", "item": "Onions (2)", "rename": "Red onions"}, blocking=True
    )
    onions = next(r for r in fake_pc.shopping if r["id"] == 10)
    assert (onions["name"], onions["amount"], onions["checked"]) == ("Red onions", "2", True)
    await hass.services.async_call(
        TODO, "update_item", {"entity_id": "todo.kitchensmith_shopping", "item": "Red onions (2)", "description": "Salsa"}, blocking=True
    )
    assert onions["source"] == "Salsa"

    await hass.services.async_call(
        TODO, "remove_item", {"entity_id": "todo.kitchensmith_shopping", "item": ["Red onions (2)", "eggs"]}, blocking=True
    )
    assert [r["name"] for r in fake_pc.shopping] == ["Milk", "Flour", "Butter"]
    assert hass.states.get("todo.kitchensmith_shopping").state == "2"


async def test_a_new_day_rolls_over_at_midnight(hass: HomeAssistant, loaded, fake_pc, freezer):
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

    calls = len([c for c in fake_pc.calls if c[1] == "/meals"])
    freezer.move_to("2026-12-20 06:00:06+00:00")  # 00:00:06 in Chicago
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len([c for c in fake_pc.calls if c[1] == "/meals"]) > calls
