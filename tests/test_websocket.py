"""The panel's and cards' commands (docs/WEBSOCKET.md)."""

from datetime import date

from custom_components.kitchensmith.api import OLDER_PC
from custom_components.kitchensmith.const import DOMAIN
from homeassistant.core import HomeAssistant


async def _call(ws, **msg):
    await ws.send_json_auto_id(msg)
    return await ws.receive_json()


async def test_reads(hass: HomeAssistant, loaded, hass_ws_client, fake_pc):
    ws = await hass_ws_client(hass)
    info = await _call(ws, type="kitchensmith/info")
    assert info["result"] == {"name": "KITCHEN-PC", "app": "2.0.6", "connected": True, "entry_id": loaded.entry_id}

    meals = (await _call(ws, type="kitchensmith/meals"))["result"]
    assert (meals["from"], meals["to"], len(meals["days"])) == ("2026-12-17", "2026-12-26", 10)
    today = next(d for d in meals["days"] if d["is_today"])
    chicken, beans = today["slots"][1]["recipes"]
    assert chicken["photo"].startswith(f"/api/kitchensmith/photo/{loaded.entry_id}/2?authSig=")
    assert chicken["thumb"].startswith(f"/api/kitchensmith/photo/{loaded.entry_id}/2/thumb?authSig=")
    assert "photo" not in beans

    other = (await _call(ws, type="kitchensmith/meals", start="2027-01-01", days=3))["result"]
    assert other["from"] == "2027-01-01" and len(other["days"]) == 3
    bad = await _call(ws, type="kitchensmith/meals", days=40)
    assert bad["success"] is False

    recipes = (await _call(ws, type="kitchensmith/recipes"))["result"]
    assert recipes["count"] == 4
    rows = {r["name"]: r for r in recipes["recipes"]}
    assert set(rows["Roast Chicken"]) == {"id", "name", "category", "subcategory", "has_photo", "thumb"}
    assert rows["Roast Chicken"]["thumb"].startswith(f"/api/kitchensmith/photo/{loaded.entry_id}/2/thumb?authSig=")
    assert "thumb" not in rows["Green Beans"]

    # A PC before 2.0.8 doesn't say which have a photo: every recipe gets a thumb URL.
    fake_pc.list_has_photo = False
    loaded.runtime_data._recipes = None
    old = (await _call(ws, type="kitchensmith/recipes"))["result"]
    beans_row = next(r for r in old["recipes"] if r["name"] == "Green Beans")
    assert beans_row["thumb"].startswith(f"/api/kitchensmith/photo/{loaded.entry_id}/3/thumb?authSig=")
    fake_pc.list_has_photo = True

    recipe = (await _call(ws, type="kitchensmith/recipe", recipe_id=2, servings="8"))["result"]
    assert (recipe["name"], recipe["servings"]) == ("Roast Chicken", "8")
    assert "photo" in recipe
    gone = await _call(ws, type="kitchensmith/recipe", recipe_id=99)
    assert gone["error"] == {"code": "not_found", "message": "There is no such recipe in KitchenSmith."}

    assert len((await _call(ws, type="kitchensmith/shopping"))["result"]["items"]) == 3
    assert (await _call(ws, type="kitchensmith/pantry"))["result"]["items"][0]["name"] == "Flour"


async def test_shopping_writes(hass: HomeAssistant, loaded, hass_ws_client, fake_pc):
    ws = await hass_ws_client(hass)
    added = (await _call(ws, type="kitchensmith/shopping/add", name="Eggs", amount="12", source="Cake"))["result"]
    assert added["status"] == "added"
    eggs = added["item"]["id"]
    assert (await _call(ws, type="kitchensmith/shopping/add", name="eggs", amount="6"))["result"]["status"] == "merged"
    blank = await _call(ws, type="kitchensmith/shopping/add", name="  ")
    assert blank["error"] == {"code": "bad_request", "message": "The name can't be blank."}

    updated = (await _call(ws, type="kitchensmith/shopping/update", item_id=eggs, checked=True, aisle="Dairy", source=None))["result"]
    assert (updated["item"]["checked"], updated["item"]["aisle"], updated["item"]["source"]) == (True, "Dairy", None)
    assert fake_pc.calls[-3][2] == {"checked": True, "aisle": "Dairy", "source": None}

    moved = (await _call(ws, type="kitchensmith/shopping/need_to_buy", item_id=12))["result"]
    assert moved["pantry_marked_out"] == 1 and moved["item"]["in_pantry"] is False
    assert (await _call(ws, type="kitchensmith/shopping/add_week"))["result"] == {"week_of": "2026-12-14", "meals": 3}
    assert (await _call(ws, type="kitchensmith/shopping/add_recipe", recipe_id=2, servings="6"))["success"]
    assert fake_pc.calls[-3][2] == {"recipe_id": 2, "servings": "6"}
    assert (await _call(ws, type="kitchensmith/shopping/remove", item_id=eggs))["success"]
    gone = await _call(ws, type="kitchensmith/shopping/remove", item_id=eggs)
    assert gone["error"]["code"] == "not_found"
    assert (await _call(ws, type="kitchensmith/shopping/clear"))["success"]
    assert fake_pc.shopping == []
    assert hass.states.get("sensor.kitchensmith_shopping_to_buy").state == "0"


async def test_planning_a_meal(hass: HomeAssistant, loaded, hass_ws_client, fake_pc):
    ws = await hass_ws_client(hass)
    added = await _call(ws, type="kitchensmith/meals/add", date="2026-12-19", slot="Lunch", recipe_id=4, servings="2")
    assert added["result"] == {"status": "added", "date": "2026-12-19", "slot": "Lunch"}
    assert fake_pc.calls[-2][:3] == ("POST", "/meals", {"date": "2026-12-19", "slot": "Lunch", "recipe_id": 4, "servings": "2"})
    # The meals are read again at once, so the cards show it.
    today = next(d for d in loaded.runtime_data.meals.data["days"] if d["is_today"])
    assert [s["slot"] for s in today["slots"]] == ["Breakfast", "Lunch", "Dinner"]

    again = await _call(ws, type="kitchensmith/meals/add", date="2026-12-19", slot="Lunch", recipe_id=4)
    assert again["result"]["status"] == "already_planned"
    gone = await _call(ws, type="kitchensmith/meals/add", date="2026-12-19", slot="Lunch", recipe_id=99)
    assert gone["error"]["code"] == "not_found"
    for bad in ({"slot": "Brunch"}, {"date": "12/19/2026"}, {"recipe_id": 0}):
        refused = await _call(ws, **{"type": "kitchensmith/meals/add", "date": "2026-12-20", "slot": "Dinner", "recipe_id": 1, **bad})
        assert refused["success"] is False, bad
    assert "Dinner" not in fake_pc.plan[date(2026, 12, 20)]

    # A PC before 2.0.9 has no such request: a sentence saying to update it, not "isn't answering".
    fake_pc.plans_meals = False
    old = await _call(ws, type="kitchensmith/meals/add", date="2026-12-20", slot="Dinner", recipe_id=1)
    assert old["error"] == {"code": "bad_request", "message": OLDER_PC}
    assert loaded.runtime_data.connected



async def test_pantry_writes(hass: HomeAssistant, loaded, hass_ws_client, fake_pc):
    ws = await hass_ws_client(hass)
    added = (await _call(ws, type="kitchensmith/pantry/add", name="Cumin", aisle="Spices"))["result"]
    assert added["status"] == "added"
    assert (await _call(ws, type="kitchensmith/pantry/add", name="flour"))["result"]["status"] == "already_there"
    item = added["item"]["id"]
    updated = (await _call(ws, type="kitchensmith/pantry/update", item_id=item, on_hand=False, added_on=None, exact_match=True))["result"]
    assert (updated["item"]["on_hand"], updated["item"]["added_on"], updated["item"]["exact_match"]) == (False, None, True)
    bad = await _call(ws, type="kitchensmith/pantry/update", item_id=item, added_on="12/1/2026")
    assert bad["success"] is False
    assert (await _call(ws, type="kitchensmith/pantry/remove", item_id=item))["success"]
    assert [p["name"] for p in fake_pc.pantry] == ["Flour"]


async def test_a_pc_that_doesnt_answer(hass: HomeAssistant, loaded, hass_ws_client, fake_pc):
    ws = await hass_ws_client(hass)
    fake_pc.up = False
    result = await _call(ws, type="kitchensmith/shopping/add", name="Eggs")
    assert result["error"]["code"] == "unavailable"
    assert "isn't answering" in result["error"]["message"]
    result = await _call(ws, type="kitchensmith/shopping")
    assert result["error"]["code"] == "unavailable"


async def test_nothing_set_up(hass: HomeAssistant, hass_ws_client):
    from homeassistant.setup import async_setup_component

    assert await async_setup_component(hass, DOMAIN, {})
    ws = await hass_ws_client(hass)
    result = await _call(ws, type="kitchensmith/shopping")
    assert result["error"] == {"code": "not_loaded", "message": "KitchenSmith isn't set up in Home Assistant."}


async def test_live_updates(hass: HomeAssistant, loaded, hass_ws_client, fake_pc):
    ws = await hass_ws_client(hass)
    await ws.send_json_auto_id({"type": "kitchensmith/subscribe"})
    assert (await ws.receive_json())["success"]
    first = (await ws.receive_json())["event"]
    assert set(first) == {"connected", "shopping", "pantry", "meals"}
    assert first["connected"] is True

    fake_pc.shopping[0]["checked"] = True  # changed on a phone
    await loaded.runtime_data.lists.async_refresh()
    await hass.async_block_till_done()
    change = (await ws.receive_json())["event"]
    assert set(change) == {"connected", "shopping"}
    assert change["shopping"]["items"][0]["checked"] is True

    fake_pc.up = False
    await loaded.runtime_data.lists.async_refresh()
    await hass.async_block_till_done()
    assert (await ws.receive_json())["event"] == {"connected": False}
