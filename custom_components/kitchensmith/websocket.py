"""The websocket commands the KitchenSmith panel and cards use (docs/WEBSOCKET.md). Only Home Assistant talks to the PC."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
import functools
import re
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.http.auth import async_sign_path
from homeassistant.core import HomeAssistant, callback

from .api import BadRequest, KitchenSmithError, NotFound
from .const import PHOTO_URL, PHOTO_URL_LIFETIME
from .coordinator import KitchenSmithConfigEntry, loaded_entries

ERR_NOT_LOADED = "not_loaded"
ERR_UNAVAILABLE = "unavailable"
ERR_NOT_FOUND = "not_found"
ERR_BAD_REQUEST = "bad_request"

NOT_LOADED = "KitchenSmith isn't set up in Home Assistant."
UNAVAILABLE = "The KitchenSmith PC isn't answering. Try again when it's on."

DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
SLOTS = ("Breakfast", "Lunch", "Dinner")
_ENTRY = vol.Optional("entry_id")
_ID = vol.All(vol.Coerce(int), vol.Range(min=1))
_NAME = vol.All(str, vol.Length(max=200))
_OPT_TEXT = lambda n: vol.Any(None, vol.All(str, vol.Length(max=n)))  # noqa: E731
_SERVINGS = vol.Any(None, vol.All(str, vol.Length(max=20)))

Handler = Callable[[HomeAssistant, websocket_api.ActiveConnection, dict[str, Any], KitchenSmithConfigEntry], Awaitable[Any]]


def _entry(hass: HomeAssistant, entry_id: str | None) -> KitchenSmithConfigEntry | None:
    entries = loaded_entries(hass)
    if entry_id:
        entries = [e for e in entries if e.entry_id == entry_id]
    return entries[0] if entries else None


def _command(schema: dict, *, write: bool = False) -> Callable[[Handler], Callable]:
    """A command bound to one loaded entry; a PC refusal becomes a websocket error with its sentence."""

    def wrap(handler: Handler) -> Callable:
        @websocket_api.websocket_command({**schema, _ENTRY: str})
        @websocket_api.async_response
        @functools.wraps(handler)
        async def run(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
            entry = _entry(hass, msg.get("entry_id"))
            if entry is None:
                connection.send_error(msg["id"], ERR_NOT_LOADED, NOT_LOADED)
                return
            try:
                result = await handler(hass, connection, msg, entry)
            except NotFound as err:
                connection.send_error(msg["id"], ERR_NOT_FOUND, str(err))
            except BadRequest as err:
                connection.send_error(msg["id"], ERR_BAD_REQUEST, str(err))
            except KitchenSmithError:
                connection.send_error(msg["id"], ERR_UNAVAILABLE, UNAVAILABLE)
            else:
                connection.send_result(msg["id"], result if result is not None else {})
            finally:
                if write:
                    await entry.runtime_data.lists.async_refresh()

        return run

    return wrap


def _sign(hass: HomeAssistant, connection: websocket_api.ActiveConnection, entry: KitchenSmithConfigEntry, recipe: dict[str, Any]) -> dict[str, Any]:
    """Adds signed photo and thumb URLs to a recipe that has a photo."""
    if not recipe.get("has_photo") or not isinstance(recipe.get("id"), int):
        return recipe
    base = f"{PHOTO_URL}/{entry.entry_id}/{recipe['id']}"
    signed = functools.partial(
        async_sign_path, hass, expiration=PHOTO_URL_LIFETIME, refresh_token_id=connection.refresh_token_id
    )
    return {**recipe, "photo": signed(base), "thumb": signed(f"{base}/thumb")}


def _signed_meals(hass, connection, entry, meals: dict[str, Any] | None) -> dict[str, Any] | None:
    if meals is None:
        return None
    days = []
    for day in meals.get("days") or []:
        slots = [
            {**slot, "recipes": [_sign(hass, connection, entry, r) for r in slot.get("recipes") or []]}
            for slot in day.get("slots") or []
        ]
        days.append({**day, "slots": slots})
    return {**meals, "days": days}


def _clean(msg: dict[str, Any], keys: tuple[str, ...]) -> dict[str, Any]:
    return {k: msg[k] for k in keys if k in msg}


# Reads.
@_command({vol.Required("type"): "kitchensmith/info"})
async def ws_info(hass, connection, msg, entry):
    info = entry.runtime_data.info
    return {
        "name": info.get("name"),
        "app": info.get("app"),
        "connected": entry.runtime_data.connected,
        "entry_id": entry.entry_id,
    }


@_command(
    {
        vol.Required("type"): "kitchensmith/meals",
        vol.Optional("start"): vol.All(str, vol.Match(DATE)),
        vol.Optional("days"): vol.All(vol.Coerce(int), vol.Range(min=1, max=31)),
    }
)
async def ws_meals(hass, connection, msg, entry):
    runtime = entry.runtime_data
    if "start" in msg or "days" in msg:
        meals = await runtime.api.meals(msg.get("start"), msg.get("days"))
    else:
        if runtime.meals.data is None or not runtime.meals.last_update_success:
            await runtime.meals.async_refresh()
        if runtime.meals.data is None or not runtime.meals.last_update_success:
            raise KitchenSmithError(UNAVAILABLE)
        meals = runtime.meals.data
    return _signed_meals(hass, connection, entry, meals)


@_command(
    {
        vol.Required("type"): "kitchensmith/meals/add",
        vol.Required("date"): vol.All(str, vol.Match(DATE)),
        vol.Required("slot"): vol.In(SLOTS),
        vol.Required("recipe_id"): _ID,
        vol.Optional("servings"): _SERVINGS,
    }
)
async def ws_meals_add(hass, connection, msg, entry):
    runtime = entry.runtime_data
    try:
        result = await runtime.api.plan_meal(msg["date"], msg["slot"], msg["recipe_id"], msg.get("servings"))
    finally:
        await runtime.meals.async_refresh()
    return {"status": result.get("status"), "date": result.get("date"), "slot": result.get("slot")}


@_command({vol.Required("type"): "kitchensmith/recipes"})
async def ws_recipes(hass, connection, msg, entry):
    data = await entry.runtime_data.recipes()
    # KitchenSmith 2.0.8 says which recipes have a photo, and only those get a signed thumb URL. An earlier PC doesn't
    # say (no has_photo), so every recipe gets one; a recipe with no photo answers 404 and the list shows a plain tile.
    signed = functools.partial(
        async_sign_path, hass, expiration=PHOTO_URL_LIFETIME, refresh_token_id=connection.refresh_token_id
    )
    recipes = [
        {**r, "thumb": signed(f"{PHOTO_URL}/{entry.entry_id}/{r['id']}/thumb")}
        if isinstance(r.get("id"), int) and r.get("has_photo", True) is not False
        else r
        for r in data.get("recipes") or []
    ]
    return {**data, "recipes": recipes}


@_command({vol.Required("type"): "kitchensmith/recipe", vol.Required("recipe_id"): _ID, vol.Optional("servings"): _SERVINGS})
async def ws_recipe(hass, connection, msg, entry):
    recipe = await entry.runtime_data.api.recipe(msg["recipe_id"], msg.get("servings"))
    return _sign(hass, connection, entry, recipe)


async def _lists(entry: KitchenSmithConfigEntry):
    lists = entry.runtime_data.lists
    if lists.data is None or not lists.last_update_success:
        await lists.async_refresh()
    if lists.data is None or not lists.last_update_success:
        raise KitchenSmithError(UNAVAILABLE)
    return lists.data


@_command({vol.Required("type"): "kitchensmith/shopping"})
async def ws_shopping(hass, connection, msg, entry):
    return (await _lists(entry)).shopping


@_command({vol.Required("type"): "kitchensmith/pantry"})
async def ws_pantry(hass, connection, msg, entry):
    return (await _lists(entry)).pantry


# The shopping list.
@_command(
    {
        vol.Required("type"): "kitchensmith/shopping/add",
        vol.Required("name"): _NAME,
        vol.Optional("amount"): _OPT_TEXT(50),
        vol.Optional("unit"): _OPT_TEXT(50),
        vol.Optional("source"): _OPT_TEXT(500),
    },
    write=True,
)
async def ws_shopping_add(hass, connection, msg, entry):
    result = await entry.runtime_data.api.shopping_add(_clean(msg, ("name", "amount", "unit", "source")))
    return {"status": result.get("status"), "item": result.get("item")}


@_command(
    {
        vol.Required("type"): "kitchensmith/shopping/update",
        vol.Required("item_id"): _ID,
        vol.Optional("checked"): bool,
        vol.Optional("name"): _NAME,
        vol.Optional("amount"): _OPT_TEXT(50),
        vol.Optional("unit"): _OPT_TEXT(50),
        vol.Optional("aisle"): _OPT_TEXT(100),
        vol.Optional("source"): _OPT_TEXT(500),
    },
    write=True,
)
async def ws_shopping_update(hass, connection, msg, entry):
    fields = _clean(msg, ("checked", "name", "amount", "unit", "aisle", "source"))
    result = await entry.runtime_data.api.shopping_update(msg["item_id"], fields)
    return {"item": result.get("item")}


@_command({vol.Required("type"): "kitchensmith/shopping/need_to_buy", vol.Required("item_id"): _ID}, write=True)
async def ws_need_to_buy(hass, connection, msg, entry):
    result = await entry.runtime_data.api.shopping_need_to_buy(msg["item_id"])
    return {"pantry_marked_out": result.get("pantry_marked_out"), "item": result.get("item")}


@_command({vol.Required("type"): "kitchensmith/shopping/remove", vol.Required("item_id"): _ID}, write=True)
async def ws_shopping_remove(hass, connection, msg, entry):
    await entry.runtime_data.api.shopping_remove(msg["item_id"])


@_command({vol.Required("type"): "kitchensmith/shopping/add_week"}, write=True)
async def ws_add_week(hass, connection, msg, entry):
    result = await entry.runtime_data.api.shopping_add_week()
    return {"week_of": result.get("week_of"), "meals": result.get("meals")}


@_command(
    {vol.Required("type"): "kitchensmith/shopping/add_recipe", vol.Required("recipe_id"): _ID, vol.Optional("servings"): _SERVINGS},
    write=True,
)
async def ws_add_recipe(hass, connection, msg, entry):
    await entry.runtime_data.api.shopping_add_recipe(msg["recipe_id"], msg.get("servings"))


@_command({vol.Required("type"): "kitchensmith/shopping/clear"}, write=True)
async def ws_clear(hass, connection, msg, entry):
    await entry.runtime_data.api.shopping_clear()


# The pantry.
@_command(
    {vol.Required("type"): "kitchensmith/pantry/add", vol.Required("name"): _NAME, vol.Optional("aisle"): _OPT_TEXT(100)},
    write=True,
)
async def ws_pantry_add(hass, connection, msg, entry):
    result = await entry.runtime_data.api.pantry_add(_clean(msg, ("name", "aisle")))
    return {"status": result.get("status"), "item": result.get("item")}


@_command(
    {
        vol.Required("type"): "kitchensmith/pantry/update",
        vol.Required("item_id"): _ID,
        vol.Optional("on_hand"): bool,
        vol.Optional("aisle"): _OPT_TEXT(100),
        vol.Optional("added_on"): vol.Any(None, vol.All(str, vol.Match(DATE))),
        vol.Optional("exact_match"): bool,
    },
    write=True,
)
async def ws_pantry_update(hass, connection, msg, entry):
    fields = _clean(msg, ("on_hand", "aisle", "added_on", "exact_match"))
    result = await entry.runtime_data.api.pantry_update(msg["item_id"], fields)
    return {"item": result.get("item")}


@_command({vol.Required("type"): "kitchensmith/pantry/remove", vol.Required("item_id"): _ID}, write=True)
async def ws_pantry_remove(hass, connection, msg, entry):
    await entry.runtime_data.api.pantry_remove(msg["item_id"])


# Live updates.
@websocket_api.websocket_command({vol.Required("type"): "kitchensmith/subscribe", _ENTRY: str})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entry = _entry(hass, msg.get("entry_id"))
    if entry is None:
        connection.send_error(msg["id"], ERR_NOT_LOADED, NOT_LOADED)
        return
    runtime = entry.runtime_data
    sent: dict[str, Any] = {}

    @callback
    def push() -> None:
        event: dict[str, Any] = {"connected": runtime.connected}
        lists = runtime.lists.data
        parts = {
            "shopping": lists.shopping if lists else None,
            "pantry": lists.pantry if lists else None,
            "meals": runtime.meals.data,
        }
        for name, value in parts.items():
            if value is not None and sent.get(name) != value:
                sent[name] = value
                event[name] = _signed_meals(hass, connection, entry, value) if name == "meals" else value
        connection.send_message(websocket_api.event_message(msg["id"], event))

    unsubs = [runtime.lists.async_add_listener(push), runtime.meals.async_add_listener(push)]

    @callback
    def stop() -> None:
        for unsub in unsubs:
            unsub()

    connection.subscriptions[msg["id"]] = stop
    connection.send_result(msg["id"])
    push()


@callback
def async_setup_websocket(hass: HomeAssistant) -> None:
    for command in (
        ws_info,
        ws_meals,
        ws_meals_add,
        ws_recipes,
        ws_recipe,
        ws_shopping,
        ws_pantry,
        ws_shopping_add,
        ws_shopping_update,
        ws_need_to_buy,
        ws_shopping_remove,
        ws_add_week,
        ws_add_recipe,
        ws_clear,
        ws_pantry_add,
        ws_pantry_update,
        ws_pantry_remove,
        ws_subscribe,
    ):
        websocket_api.async_register_command(hass, command)
