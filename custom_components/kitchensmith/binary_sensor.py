"""binary_sensor.kitchensmith_connected: whether the main PC answers."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import KitchenSmithConfigEntry, ListsCoordinator
from .entity import device_info, unique_id


async def async_setup_entry(
    hass: HomeAssistant, entry: KitchenSmithConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([Connected(entry)])


class Connected(CoordinatorEntity[ListsCoordinator], BinarySensorEntity):
    _attr_has_entity_name = True
    _attr_translation_key = "connected"
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, entry: KitchenSmithConfigEntry) -> None:
        super().__init__(entry.runtime_data.lists)
        self._attr_unique_id = unique_id(entry, "connected")
        self._attr_device_info = device_info(entry)

    @property
    def available(self) -> bool:
        return True

    @property
    def is_on(self) -> bool:
        return self.coordinator.last_update_success
