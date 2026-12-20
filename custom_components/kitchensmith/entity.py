"""The KitchenSmith device every entity belongs to."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceInfo

from .const import DOMAIN, NAME
from .coordinator import KitchenSmithConfigEntry


def device_info(entry: KitchenSmithConfigEntry) -> DeviceInfo:
    info = entry.runtime_data.info
    return DeviceInfo(
        identifiers={(DOMAIN, entry.unique_id or entry.entry_id)},
        name=NAME,
        manufacturer="VibeForgeDev",
        model="KitchenSmith main PC",
        sw_version=str(info.get("app") or ""),
    )


def unique_id(entry: KitchenSmithConfigEntry, key: str) -> str:
    return f"{entry.unique_id or entry.entry_id}_{key}"
