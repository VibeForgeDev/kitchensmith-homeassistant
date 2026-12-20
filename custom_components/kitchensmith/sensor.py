"""Today's and tomorrow's meals, and how much is left to buy."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .coordinator import KitchenSmithConfigEntry, ListsCoordinator, MealsCoordinator
from .entity import device_info, unique_id
from .meals import NOTHING_PLANNED, clip, day, slot_names, to_buy


async def async_setup_entry(
    hass: HomeAssistant, entry: KitchenSmithConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([DaySensor(entry, 0, "today"), DaySensor(entry, 1, "tomorrow"), ToBuySensor(entry)])


def _today(meals: dict[str, Any] | None) -> date:
    """The PC's today (it decides the window), else Home Assistant's."""
    try:
        return date.fromisoformat(str((meals or {}).get("today")))
    except ValueError:
        return dt_util.now().date()


class DaySensor(CoordinatorEntity[MealsCoordinator], SensorEntity):
    """State: that day's dinner. Attributes: every slot that day."""

    _attr_has_entity_name = True

    def __init__(self, entry: KitchenSmithConfigEntry, offset: int, key: str) -> None:
        super().__init__(entry.runtime_data.meals)
        self._offset = offset
        self._attr_translation_key = key
        self._attr_unique_id = unique_id(entry, key)
        self._attr_device_info = device_info(entry)

    def _slots(self) -> tuple[date, dict[str, str]]:
        when = _today(self.coordinator.data) + timedelta(days=self._offset)
        return when, slot_names(day(self.coordinator.data, when))

    @property
    def native_value(self) -> str:
        _, slots = self._slots()
        return clip(slots.get("Dinner") or NOTHING_PLANNED)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        when, slots = self._slots()
        return {
            "date": when.isoformat(),
            "breakfast": slots.get("Breakfast"),
            "lunch": slots.get("Lunch"),
            "dinner": slots.get("Dinner"),
            "slots": slots,
        }


class ToBuySensor(CoordinatorEntity[ListsCoordinator], SensorEntity):
    """Unchecked rows that need buying ("Already in my kitchen" rows don't count)."""

    _attr_has_entity_name = True
    _attr_translation_key = "shopping_to_buy"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "items"

    def __init__(self, entry: KitchenSmithConfigEntry) -> None:
        super().__init__(entry.runtime_data.lists)
        self._attr_unique_id = unique_id(entry, "shopping_to_buy")
        self._attr_device_info = device_info(entry)

    @property
    def native_value(self) -> int:
        data = self.coordinator.data
        return to_buy(data.shopping if data else None)
