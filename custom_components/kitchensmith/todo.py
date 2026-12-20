"""todo.kitchensmith_shopping: the shopping list as Home Assistant's own to-do list (and Assist's)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.todo import TodoItem, TodoItemStatus, TodoListEntity, TodoListEntityFeature
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .api import KitchenSmithError
from .coordinator import KitchenSmithConfigEntry, ListsCoordinator
from .entity import device_info, unique_id
from .meals import parse_summary, summary


async def async_setup_entry(
    hass: HomeAssistant, entry: KitchenSmithConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([ShoppingTodo(entry)])


class ShoppingTodo(CoordinatorEntity[ListsCoordinator], TodoListEntity):
    """Item = name plus amount and unit; its description = the row's "From"; checked = completed."""

    _attr_has_entity_name = True
    _attr_translation_key = "shopping"
    _attr_supported_features = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
        | TodoListEntityFeature.SET_DESCRIPTION_ON_ITEM
    )

    def __init__(self, entry: KitchenSmithConfigEntry) -> None:
        super().__init__(entry.runtime_data.lists)
        self._entry = entry
        self._attr_unique_id = unique_id(entry, "shopping")
        self._attr_device_info = device_info(entry)

    def _rows(self) -> list[dict[str, Any]]:
        data = self.coordinator.data
        return list((data.shopping if data else {}).get("items") or [])

    @property
    def todo_items(self) -> list[TodoItem]:
        return [
            TodoItem(
                summary=summary(row),
                uid=str(row["id"]),
                status=TodoItemStatus.COMPLETED if row.get("checked") else TodoItemStatus.NEEDS_ACTION,
                description=row.get("source") or None,
            )
            for row in self._rows()
        ]

    async def _call(self, call) -> Any:
        try:
            return await call
        except KitchenSmithError as err:
            raise HomeAssistantError(str(err)) from err
        finally:
            await self.coordinator.async_refresh()

    async def async_create_todo_item(self, item: TodoItem) -> None:
        name, amount, unit, _ = parse_summary(item.summary or "")
        if not name:
            raise ServiceValidationError("The name can't be blank.")
        fields: dict[str, Any] = {"name": name, "amount": amount, "unit": unit, "source": item.description or None}
        await self._call(self._entry.runtime_data.api.shopping_add(fields))

    async def async_update_todo_item(self, item: TodoItem) -> None:
        row = next((r for r in self._rows() if str(r["id"]) == item.uid), None)
        if row is None:
            raise ServiceValidationError("That item isn't on the shopping list any more.")
        fields: dict[str, Any] = {}
        if item.summary is not None and item.summary != summary(row):
            name, amount, unit, has_quantity = parse_summary(item.summary)
            if not name:
                raise ServiceValidationError("The name can't be blank.")
            fields["name"] = name
            if has_quantity:
                fields["amount"] = amount
                fields["unit"] = unit
        if (item.description or None) != (row.get("source") or None):
            fields["source"] = item.description or None
        if item.status is not None:
            checked = item.status == TodoItemStatus.COMPLETED
            if checked != bool(row.get("checked")):
                fields["checked"] = checked
        if fields:
            await self._call(self._entry.runtime_data.api.shopping_update(row["id"], fields))

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        api = self._entry.runtime_data.api
        try:
            for uid in uids:
                if uid.isdigit():
                    await api.shopping_remove(int(uid))
        except KitchenSmithError as err:
            raise HomeAssistantError(str(err)) from err
        finally:
            await self.coordinator.async_refresh()
