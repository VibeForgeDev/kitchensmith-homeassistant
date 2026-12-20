"""The PC client: the key as Bearer, and each refusal as its own error with the PC's sentence."""

import asyncio

import pytest

from custom_components.kitchensmith.api import (
    BadRequest,
    CannotConnect,
    InvalidAuth,
    KitchenSmithApi,
    NotFound,
    NotMainPc,
    NotSetUp,
    OLDER_PC,
    OlderPc,
    base_url,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

BASE = "http://kitchen-pc.local:5000/api/ha/v1"


def _api(hass):
    return KitchenSmithApi(async_get_clientsession(hass), "kitchen-pc.local", 5000, "k" * 32)


async def test_the_key_goes_as_bearer_and_json_comes_back(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.get(f"{BASE}/info", json={"name": "PC", "household": "ab" * 8})
    assert (await _api(hass).info())["name"] == "PC"
    assert aioclient_mock.mock_calls[0][3]["Authorization"] == "Bearer " + "k" * 32
    assert "k" * 32 not in repr(_api(hass))


async def test_writes_send_json(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.post(f"{BASE}/shopping", json={"ok": True, "status": "added", "item": {}})
    await _api(hass).shopping_add({"name": "Milk"})
    assert aioclient_mock.mock_calls[0][2] == {"name": "Milk"}


@pytest.mark.parametrize(
    ("status", "body", "error"),
    [
        (401, {"ok": False, "code": "unauthorized", "error": "Wrong key."}, InvalidAuth),
        (503, {"ok": False, "code": "not_set_up", "error": "Not set up."}, NotSetUp),
        (503, {"ok": False, "code": "not_main_pc", "error": "Not main."}, NotMainPc),
        (404, {"ok": False, "code": "not_found", "error": "Gone."}, NotFound),
        (400, {"ok": False, "code": "bad_request", "error": "Blank."}, BadRequest),
        (500, None, CannotConnect),
        (404, None, CannotConnect),
    ],
)
async def test_refusals(hass: HomeAssistant, aioclient_mock, status, body, error):
    aioclient_mock.get(f"{BASE}/info", status=status, json=body)
    with pytest.raises(error) as raised:
        await _api(hass).info()
    if body:
        assert str(raised.value) == body["error"]


async def test_planning_a_meal_on_an_older_pc_says_to_update(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.post(f"{BASE}/meals", json={"ok": True, "status": "added", "date": "2026-12-20", "slot": "Dinner"})
    assert (await _api(hass).plan_meal("2026-12-20", "Dinner", 7, "4"))["status"] == "added"
    assert aioclient_mock.mock_calls[0][2] == {"date": "2026-12-20", "slot": "Dinner", "recipe_id": 7, "servings": "4"}

    for status in (404, 405):
        aioclient_mock.clear_requests()
        aioclient_mock.post(f"{BASE}/meals", status=status, text="")
        with pytest.raises(OlderPc) as raised:
            await _api(hass).plan_meal("2026-12-20", "Dinner", 7)
        assert str(raised.value) == OLDER_PC
    # A KitchenSmith refusal stays itself.
    aioclient_mock.clear_requests()
    aioclient_mock.post(f"{BASE}/meals", status=404, json={"ok": False, "code": "not_found", "error": "Gone."})
    with pytest.raises(NotFound):
        await _api(hass).plan_meal("2026-12-20", "Dinner", 7)


async def test_no_answer_is_cannot_connect(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.get(f"{BASE}/info", exc=asyncio.TimeoutError())
    with pytest.raises(CannotConnect):
        await _api(hass).info()


async def test_photos_are_bytes(hass: HomeAssistant, aioclient_mock):
    aioclient_mock.get(f"{BASE}/photos/7/thumb", content=b"\xff\xd8x")
    assert await _api(hass).photo(7, thumb=True) == b"\xff\xd8x"


def test_ipv6_goes_in_brackets():
    assert base_url("fe80::1", 5000) == "http://[fe80::1]:5000/api/ha/v1"
    assert base_url("kitchen-pc.local", 5000) == "http://kitchen-pc.local:5000/api/ha/v1"
