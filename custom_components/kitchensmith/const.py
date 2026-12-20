"""Constants for the KitchenSmith integration."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "kitchensmith"
NAME: Final = "KitchenSmith"

CONF_KEY: Final = "key"
DEFAULT_PORT: Final = 5000

# The PC announces itself as _kitchensmith._tcp; only a main PC (role=master) answers Home Assistant.
ZEROCONF_TYPE: Final = "_kitchensmith._tcp.local."
TXT_VERSION: Final = "1"
ROLE_MAIN: Final = "master"

MEALS_INTERVAL: Final = timedelta(minutes=5)
LISTS_INTERVAL: Final = timedelta(seconds=30)
REQUEST_TIMEOUT: Final = 15
RECIPES_CACHE_SECONDS: Final = 60
PHOTO_URL_LIFETIME: Final = timedelta(hours=24)

# The app's slot times for calendar events (one hour each); any other slot is at noon.
SLOT_TIMES: Final = {"Breakfast": (7, 0), "Lunch": (12, 0), "Dinner": (18, 0)}
SLOT_ORDER: Final = ("Breakfast", "Lunch", "Dinner")

PANEL_URL_PATH: Final = "kitchensmith"
PANEL_ELEMENT: Final = "kitchensmith-panel"
PANEL_ICON: Final = "mdi:chef-hat"
STATIC_URL: Final = "/kitchensmith_static"
PHOTO_URL: Final = "/api/kitchensmith/photo"

ISSUE_NOT_MAIN_PC: Final = "not_main_pc"
