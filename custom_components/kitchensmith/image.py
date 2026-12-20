"""image.kitchensmith_dinner: tonight's dinner photo (the first recipe in Dinner with a photo)."""

from __future__ import annotations

from homeassistant.components.image import ImageEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .api import KitchenSmithError
from .coordinator import KitchenSmithConfigEntry, MealsCoordinator
from .entity import device_info, unique_id
from .meals import dinner_photo
from .sensor import _today


async def async_setup_entry(
    hass: HomeAssistant, entry: KitchenSmithConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([DinnerImage(hass, entry)])


class DinnerImage(CoordinatorEntity[MealsCoordinator], ImageEntity):
    _attr_has_entity_name = True
    _attr_translation_key = "dinner"
    _attr_content_type = "image/jpeg"

    def __init__(self, hass: HomeAssistant, entry: KitchenSmithConfigEntry) -> None:
        CoordinatorEntity.__init__(self, entry.runtime_data.meals)
        ImageEntity.__init__(self, hass)
        self._entry = entry
        self._attr_unique_id = unique_id(entry, "dinner")
        self._attr_device_info = device_info(entry)
        self._recipe: int | None = None
        self._bytes: bytes | None = None
        self._pick()

    def _pick(self) -> None:
        data = self.coordinator.data
        recipe = dinner_photo(data, _today(data))
        if recipe != self._recipe or self._attr_image_last_updated is None:
            self._recipe = recipe
            self._bytes = None
            self._attr_image_last_updated = dt_util.utcnow()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._pick()
        super()._handle_coordinator_update()

    async def async_image(self) -> bytes | None:
        if self._recipe is None:
            return None
        if self._bytes is None:
            try:
                self._bytes = await self._entry.runtime_data.api.photo(self._recipe)
            except KitchenSmithError:
                return None
        return self._bytes
