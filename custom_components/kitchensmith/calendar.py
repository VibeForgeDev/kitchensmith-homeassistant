"""calendar.kitchensmith_meals: one event per planned slot."""

from __future__ import annotations

from datetime import date, datetime, timedelta

from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .api import KitchenSmithError
from .coordinator import KitchenSmithConfigEntry, MealsCoordinator
from .entity import device_info, unique_id
from .meals import MealEvent, events

MAX_DAYS = 31
MAX_SPAN_DAYS = 93


async def async_setup_entry(
    hass: HomeAssistant, entry: KitchenSmithConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([MealsCalendar(entry)])


def _event(e: MealEvent) -> CalendarEvent:
    return CalendarEvent(start=e.start, end=e.end, summary=e.summary, description=e.description, uid=e.uid)


class MealsCalendar(CoordinatorEntity[MealsCoordinator], CalendarEntity):
    _attr_has_entity_name = True
    _attr_translation_key = "meals"

    def __init__(self, entry: KitchenSmithConfigEntry) -> None:
        super().__init__(entry.runtime_data.meals)
        self._entry = entry
        self._attr_unique_id = unique_id(entry, "meals")
        self._attr_device_info = device_info(entry)

    @property
    def event(self) -> CalendarEvent | None:
        """The meal now, or the next one."""
        now = dt_util.now()
        upcoming = [e for e in events(self.coordinator.data, dt_util.get_default_time_zone()) if e.end > now]
        return _event(min(upcoming, key=lambda e: e.start)) if upcoming else None

    async def async_get_events(self, hass: HomeAssistant, start_date: datetime, end_date: datetime) -> list[CalendarEvent]:
        zone = dt_util.get_default_time_zone()
        first = dt_util.as_local(start_date).date()
        last = dt_util.as_local(end_date).date()
        if (last - first).days > MAX_SPAN_DAYS:
            last = first + timedelta(days=MAX_SPAN_DAYS)
        data = self.coordinator.data or {}
        found: list[MealEvent] = []
        if _covers(data, first, last):
            found = events(data, zone)
        else:
            day = first
            while day <= last:
                days = min(MAX_DAYS, (last - day).days + 1)
                try:
                    chunk = await self._entry.runtime_data.api.meals(day.isoformat(), days)
                except KitchenSmithError as err:
                    raise HomeAssistantError(str(err)) from err
                found.extend(events(chunk, zone))
                day += timedelta(days=days)
        return [_event(e) for e in found if e.end > start_date and e.start < end_date]


def _covers(data: dict, first: date, last: date) -> bool:
    try:
        return date.fromisoformat(data["from"]) <= first and last <= date.fromisoformat(data["to"])
    except (KeyError, TypeError, ValueError):
        return False
