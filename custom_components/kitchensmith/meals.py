"""Pure helpers over the PC's meals and shopping JSON, shared by the entities (tested without Home Assistant)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, tzinfo
import re
from typing import Any

from .const import SLOT_ORDER, SLOT_TIMES

MAX_STATE = 255
NOTHING_PLANNED = "Nothing planned"


@dataclass(frozen=True)
class MealEvent:
    uid: str
    summary: str
    description: str
    start: datetime
    end: datetime


def slot_key(slot: str) -> tuple[int, str]:
    return (SLOT_ORDER.index(slot) if slot in SLOT_ORDER else len(SLOT_ORDER), slot)


def day(meals: dict[str, Any] | None, when: date) -> dict[str, Any] | None:
    for d in (meals or {}).get("days") or []:
        if d.get("date") == when.isoformat():
            return d
    return None


def slot_names(day_data: dict[str, Any] | None) -> dict[str, str]:
    """{"Breakfast": "Pancakes", ...} for the slots planned that day, in the app's order."""
    slots = sorted((day_data or {}).get("slots") or [], key=lambda s: slot_key(str(s.get("slot"))))
    return {str(s.get("slot")): names(s) for s in slots if s.get("recipes")}


def names(slot: dict[str, Any]) -> str:
    given = slot.get("names")
    if isinstance(given, str) and given:
        return given
    return ", ".join(str(r.get("name")) for r in slot.get("recipes") or [])


def clip(text: str, limit: int = MAX_STATE) -> str:
    return text if len(text) <= limit else text[: limit - 3].rstrip() + "..."


def events(meals: dict[str, Any] | None, zone: tzinfo) -> list[MealEvent]:
    """One event per planned slot, at the app's slot times, one hour long."""
    found: list[MealEvent] = []
    for d in (meals or {}).get("days") or []:
        try:
            when = date.fromisoformat(str(d.get("date")))
        except ValueError:
            continue
        for slot in sorted(d.get("slots") or [], key=lambda s: slot_key(str(s.get("slot")))):
            recipes = slot.get("recipes") or []
            if not recipes:
                continue
            name = str(slot.get("slot"))
            hour, minute = SLOT_TIMES.get(name, (12, 0))
            start = datetime.combine(when, time(hour, minute), tzinfo=zone)
            listed = names(slot)
            found.append(
                MealEvent(
                    uid=f"{when.isoformat()}|{name}",
                    summary=f"{name}: {listed}",
                    description="\n".join(str(r.get("name")) for r in recipes),
                    start=start,
                    end=start + timedelta(hours=1),
                )
            )
    return found


def dinner_photo(meals: dict[str, Any] | None, when: date) -> int | None:
    """The first recipe with a photo in that day's Dinner."""
    for slot in (day(meals, when) or {}).get("slots") or []:
        if slot.get("slot") == "Dinner":
            for r in slot.get("recipes") or []:
                if r.get("has_photo") and isinstance(r.get("id"), int):
                    return r["id"]
    return None


def to_buy(shopping: dict[str, Any] | None) -> int:
    return sum(1 for i in (shopping or {}).get("items") or [] if not i.get("checked") and not i.get("in_pantry"))


# A to-do item's summary is the name, then the amount and unit in brackets: "Milk (1 gal)".
_SUMMARY = re.compile(r"^(?P<name>.*?)\s*\((?P<qty>[^()]*)\)\s*$")


def summary(item: dict[str, Any]) -> str:
    qty = " ".join(str(p) for p in (item.get("amount"), item.get("unit")) if p)
    return f"{item.get('name')} ({qty})" if qty else str(item.get("name"))


def parse_summary(text: str) -> tuple[str, str | None, str | None, bool]:
    """(name, amount, unit, has_quantity). "Milk (1 gal)" -> ("Milk", "1", "gal", True); "Milk" -> ("Milk", None, None, False)."""
    text = text.strip()
    m = _SUMMARY.match(text)
    if not m or not m.group("name").strip():
        return text, None, None, False
    qty = m.group("qty").strip()
    amount, _, unit = qty.partition(" ")
    return m.group("name").strip(), amount or None, unit.strip() or None, True
