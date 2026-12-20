"""A fake KitchenSmith PC (in memory, the PC's rules as tests need them) and the fixtures that set the integration up."""

from __future__ import annotations

from copy import deepcopy
from datetime import date, timedelta
import hashlib
import json
from typing import Any
from unittest.mock import patch

import pytest

from custom_components.kitchensmith.api import (
    BadRequest,
    CannotConnect,
    InvalidAuth,
    NotFound,
    NotMainPc,
    NotSetUp,
    OLDER_PC,
    OlderPc,
)
from custom_components.kitchensmith.const import CONF_KEY, DOMAIN
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

KEY = "0123456789abcdef0123456789abcdef"
HOUSEHOLD = "a1b2c3d4e5f60718"
HOST = "kitchen-pc.local"
TODAY = date(2026, 12, 19)


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Lets Home Assistant load custom_components/kitchensmith."""
    yield


def _recipe(rid: int, name: str, *, photo: bool = True, category: str | None = "Main dish") -> dict[str, Any]:
    return {
        "id": rid,
        "recipe_uuid": f"uuid-{rid}",
        "name": name,
        "category": category,
        "subcategory": None,
        "rating": 4,
        "tags": [],
        "cookbook": None,
        "author": None,
        "source_url": None,
        "servings": "4",
        "servings_unit": "servings",
        "can_scale": True,
        "oven": None,
        "notes": [],
        "ingredients": [{"section": None, "name": "salt", "amount": "1", "unit": "tsp", "text": "1 tsp salt", "notes": []}],
        "steps": ["Cook it."],
        "has_photo": photo,
    }


class FakePc:
    """The PC's /api/ha/v1 as the integration sees it through KitchenSmithApi."""

    def __init__(self) -> None:
        # KitchenSmith 2.0.8 and later say which recipes have a photo; False is an earlier PC.
        self.list_has_photo = True
        # KitchenSmith 2.0.9 and later plan meals; False is an earlier PC.
        self.plans_meals = True
        self.key: str | None = KEY
        self.main = True
        self.up = True
        self.calls: list[tuple[str, str, Any]] = []
        self.recipes = {
            1: _recipe(1, "Pancakes", category="Breakfast"),
            2: _recipe(2, "Roast Chicken"),
            3: _recipe(3, "Green Beans", photo=False, category="Side"),
            4: _recipe(4, "Tomato Soup", category="Soup"),
        }
        # date -> slot -> [recipe ids]
        self.plan: dict[date, dict[str, list[int]]] = {
            TODAY - timedelta(days=2): {"Dinner": [4]},
            TODAY: {"Breakfast": [1], "Dinner": [2, 3]},
            TODAY + timedelta(days=1): {"Lunch": [4]},
            TODAY + timedelta(days=20): {"Dinner": [2]},
        }
        self.shopping: list[dict[str, Any]] = [
            {"id": 10, "name": "Onions", "amount": "2", "unit": None, "aisle": "Produce", "in_pantry": False, "checked": False, "source": "Chili"},
            {"id": 11, "name": "Milk", "amount": "1", "unit": "gal", "aisle": "Dairy", "in_pantry": False, "checked": True, "source": None},
            {"id": 12, "name": "Flour", "amount": "2", "unit": "tbsp", "aisle": "Baking", "in_pantry": True, "checked": False, "source": None},
        ]
        self.pantry: list[dict[str, Any]] = [
            {"id": 20, "name": "Flour", "aisle": "Baking", "on_hand": True, "added_on": "2026-12-01", "exact_match": False},
        ]
        self.next_id = 100

    # Shapes.
    def info(self) -> dict[str, Any]:
        return {"name": "KITCHEN-PC", "app": "2.0.6", "household": HOUSEHOLD, "api": 1}

    def meals(self, start: date, days: int) -> dict[str, Any]:
        out = []
        for i in range(days):
            d = start + timedelta(days=i)
            slots = []
            for slot in ("Breakfast", "Lunch", "Dinner"):
                ids = self.plan.get(d, {}).get(slot)
                if ids:
                    recipes = [{**self.recipes[r], "meal_id": 1000 + r, "planned_servings": "4"} for r in ids]
                    slots.append({"slot": slot, "names": ", ".join(self.recipes[r]["name"] for r in ids), "recipes": recipes})
            out.append({"date": d.isoformat(), "weekday": d.strftime("%A"), "is_today": d == TODAY, "slots": slots})
        return {"from": start.isoformat(), "to": (start + timedelta(days=days - 1)).isoformat(), "today": TODAY.isoformat(), "days": out}

    @staticmethod
    def _version(items: list[dict[str, Any]]) -> str:
        return hashlib.sha256(json.dumps(items, sort_keys=True).encode()).hexdigest()[:16]

    def shopping_json(self) -> dict[str, Any]:
        return {"version": self._version(self.shopping), "items": deepcopy(self.shopping)}

    def pantry_json(self) -> dict[str, Any]:
        return {"version": self._version(self.pantry), "items": deepcopy(self.pantry)}

    def _row(self, rows: list[dict[str, Any]], rid: int) -> dict[str, Any]:
        for r in rows:
            if r["id"] == rid:
                return r
        raise NotFound("There is no such item. It may have been removed on another device.")

    # The transport: KitchenSmithApi._request's signature.
    async def request(self, method: str, path: str, *, body=None, params=None, raw=False, newer=False) -> Any:
        self.calls.append((method, path, body))
        if not self.up:
            raise CannotConnect("The KitchenSmith PC isn't answering.")
        if self.key is None:
            raise NotSetUp("Home Assistant isn't connected to KitchenSmith yet.")
        if self.presented != self.key:
            raise InvalidAuth("That isn't KitchenSmith's Home Assistant key.")
        if not self.main:
            raise NotMainPc("This PC isn't the household's main KitchenSmith PC.")
        parts = path.strip("/").split("/")
        if method == "GET":
            if path == "/info":
                return self.info()
            if path == "/meals":
                params = params or {}
                start = date.fromisoformat(params["start"]) if "start" in params else TODAY - timedelta(days=2)
                return self.meals(start, int(params.get("days", 10)))
            if path == "/recipes":
                keys = ("id", "name", "category", "subcategory") + (("has_photo",) if self.list_has_photo else ())
                rs = [{k: r[k] for k in keys} for r in self.recipes.values()]
                return {"count": len(rs), "categories": sorted({r["category"] or "Uncategorized" for r in rs}), "recipes": rs}
            if parts[0] == "recipes":
                r = self.recipes.get(int(parts[1]))
                if r is None:
                    raise NotFound("There is no such recipe in KitchenSmith.")
                servings = (params or {}).get("servings")
                return {**r, "servings": servings or r["servings"]}
            if parts[0] == "photos":
                r = self.recipes.get(int(parts[1]))
                if r is None or not r["has_photo"]:
                    raise NotFound("That recipe has no photo.")
                return b"\xff\xd8thumb" if len(parts) == 3 else b"\xff\xd8photo"
            if path == "/shopping":
                return self.shopping_json()
            if path == "/pantry":
                return self.pantry_json()
        if method == "POST" and path == "/meals":
            return self._plan(body or {})
        if parts[0] == "shopping":
            return self._shopping(method, parts, body or {})
        if parts[0] == "pantry":
            return self._pantry(method, parts, body or {})
        raise AssertionError(f"unexpected {method} {path}")

    def _plan(self, body: dict[str, Any]) -> Any:
        if not self.plans_meals:
            raise OlderPc(OLDER_PC)
        if body.get("recipe_id") not in self.recipes:
            raise NotFound("There is no such recipe in KitchenSmith.")
        slots = self.plan.setdefault(date.fromisoformat(body["date"]), {})
        ids = slots.setdefault(body["slot"], [])
        if body["recipe_id"] in ids:
            return {"ok": True, "status": "already_planned", "date": body["date"], "slot": body["slot"]}
        ids.append(body["recipe_id"])
        return {"ok": True, "status": "added", "date": body["date"], "slot": body["slot"]}

    def _shopping(self, method: str, parts: list[str], body: dict[str, Any]) -> Any:
        if method == "POST" and len(parts) == 1:
            if not (body.get("name") or "").strip():
                raise BadRequest("The name can't be blank.")
            for r in self.shopping:
                if r["name"].lower() == body["name"].lower() and r["unit"] == body.get("unit"):
                    return {"ok": True, "status": "merged", "item": deepcopy(r)}
            row = {"id": self.next_id, "name": body["name"], "amount": body.get("amount"), "unit": body.get("unit"),
                   "aisle": None, "in_pantry": False, "checked": False, "source": body.get("source")}
            self.next_id += 1
            self.shopping.append(row)
            return {"ok": True, "status": "added", "item": deepcopy(row)}
        if method == "POST" and parts[1] == "add-week":
            return {"ok": True, "week_of": "2026-12-14", "meals": 3}
        if method == "POST" and parts[1] == "add-recipe":
            if body.get("recipe_id") not in self.recipes:
                raise NotFound("There is no such recipe in KitchenSmith.")
            self.shopping.append({"id": self.next_id, "name": "salt", "amount": "1", "unit": "tsp", "aisle": None,
                                  "in_pantry": False, "checked": False, "source": self.recipes[body["recipe_id"]]["name"]})
            self.next_id += 1
            return {"ok": True}
        if method == "POST" and parts[1] == "clear":
            self.shopping.clear()
            return {"ok": True}
        row = self._row(self.shopping, int(parts[1]))
        if method == "PATCH":
            if "name" in body and not (body["name"] or "").strip():
                raise BadRequest("The name can't be blank.")
            row.update(body)
            return {"ok": True, "item": deepcopy(row)}
        if method == "POST" and parts[2] == "need-to-buy":
            row["in_pantry"] = False
            return {"ok": True, "pantry_marked_out": 1, "item": deepcopy(row)}
        if method == "DELETE":
            self.shopping.remove(row)
            return {"ok": True}
        raise AssertionError(parts)

    def _pantry(self, method: str, parts: list[str], body: dict[str, Any]) -> Any:
        if method == "POST":
            if not (body.get("name") or "").strip():
                raise BadRequest("The name can't be blank.")
            for p in self.pantry:
                if p["name"].lower() == body["name"].lower():
                    return {"ok": True, "status": "already_there", "item": deepcopy(p)}
            item = {"id": self.next_id, "name": body["name"], "aisle": body.get("aisle"), "on_hand": True,
                    "added_on": TODAY.isoformat(), "exact_match": False}
            self.next_id += 1
            self.pantry.append(item)
            return {"ok": True, "status": "added", "item": deepcopy(item)}
        item = self._row(self.pantry, int(parts[1]))
        if method == "PATCH":
            item.update(body)
            return {"ok": True, "item": deepcopy(item)}
        if method == "DELETE":
            self.pantry.remove(item)
            return {"ok": True}
        raise AssertionError(parts)

    presented: str | None = None


@pytest.fixture
def fake_pc() -> FakePc:
    pc = FakePc()

    async def request(self, method, path, **kwargs):
        pc.presented = self._key
        return await pc.request(method, path, **kwargs)

    with patch("custom_components.kitchensmith.api.KitchenSmithApi._request", request):
        yield pc


@pytest.fixture
def entry(hass: HomeAssistant) -> MockConfigEntry:
    e = MockConfigEntry(
        domain=DOMAIN,
        title="KITCHEN-PC",
        unique_id=HOUSEHOLD,
        data={CONF_HOST: HOST, CONF_PORT: 5000, CONF_KEY: KEY},
    )
    e.add_to_hass(hass)
    return e


@pytest.fixture
async def loaded(hass: HomeAssistant, fake_pc: FakePc, entry: MockConfigEntry, freezer) -> MockConfigEntry:
    """The integration set up against the fake PC, on 2026-12-19 at noon."""
    await hass.config.async_set_time_zone("America/Chicago")
    freezer.move_to("2026-12-19 18:00:00+00:00")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
