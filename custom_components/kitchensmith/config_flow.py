"""Setting KitchenSmith up: found on the network by mDNS (main PCs only), or added by hand, with the PC's key."""

from __future__ import annotations

from collections.abc import Mapping
import re
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo

from .api import CannotConnect, InvalidAuth, KitchenSmithApi, NotMainPc, NotSetUp
from .const import CONF_KEY, DEFAULT_PORT, DOMAIN, NAME, ROLE_MAIN, TXT_VERSION

HOUSEHOLD = re.compile(r"^[0-9a-f]{8,64}$")
KEY_TEXT = re.compile(r"^[!-~]{16,256}$")


def _clean_key(raw: str) -> str:
    return raw.strip()


class KitchenSmithConfigFlow(ConfigFlow, domain=DOMAIN):
    """One entry per household (its unique id is the PC's household hash), so a new main PC is followed, not added."""

    VERSION = 1

    def __init__(self) -> None:
        self._host: str | None = None
        self._port: int = DEFAULT_PORT
        self._name: str = NAME

    async def _check(self, host: str, port: int, key: str) -> tuple[dict[str, Any] | None, str | None]:
        """The PC's /info, or the error key the form shows."""
        if not KEY_TEXT.match(key):
            return None, "invalid_auth"
        api = KitchenSmithApi(async_get_clientsession(self.hass), host, port, key)
        try:
            info = await api.info()
        except NotSetUp:
            return None, "not_set_up"
        except InvalidAuth:
            return None, "invalid_auth"
        except NotMainPc:
            return None, "not_main_pc"
        except CannotConnect:
            return None, "cannot_connect"
        if not isinstance(info, dict) or not HOUSEHOLD.match(str(info.get("household", ""))):
            return None, "cannot_connect"
        return info, None

    # Found on the network.
    async def async_step_zeroconf(self, discovery_info: ZeroconfServiceInfo) -> ConfigFlowResult:
        props = discovery_info.properties
        if props.get("v") != TXT_VERSION or not HOUSEHOLD.match(str(props.get("hh", ""))):
            return self.async_abort(reason="not_kitchensmith")
        if props.get("role") != ROLE_MAIN:
            return self.async_abort(reason="not_main_pc")
        address = next((a for a in discovery_info.ip_addresses if a.version == 4), discovery_info.ip_address)
        host = str(address)
        port = discovery_info.port or DEFAULT_PORT
        await self.async_set_unique_id(props["hh"])
        # K5: the household's main PC moved (a handover, a new address): follow it, no new setup.
        self._abort_if_unique_id_configured(updates={CONF_HOST: host, CONF_PORT: port})
        self._host, self._port = host, port
        self._name = discovery_info.name.split("._kitchensmith", 1)[0] or NAME
        self.context["title_placeholders"] = {"name": self._name}
        return await self.async_step_zeroconf_confirm()

    async def async_step_zeroconf_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        assert self._host is not None
        if user_input is not None:
            key = _clean_key(user_input[CONF_KEY])
            info, error = await self._check(self._host, self._port, key)
            if error:
                errors["base"] = error
            elif info["household"] != self.unique_id:
                errors["base"] = "other_household"
            else:
                return self.async_create_entry(
                    title=str(info.get("name") or self._name),
                    data={CONF_HOST: self._host, CONF_PORT: self._port, CONF_KEY: key},
                )
        return self.async_show_form(
            step_id="zeroconf_confirm",
            data_schema=vol.Schema({vol.Required(CONF_KEY): str}),
            description_placeholders={"name": self._name},
            errors=errors,
        )

    # Added by hand.
    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            host = user_input[CONF_HOST].strip()
            port = user_input[CONF_PORT]
            key = _clean_key(user_input[CONF_KEY])
            info, error = await self._check(host, port, key)
            if error:
                errors["base"] = error
            else:
                await self.async_set_unique_id(info["household"])
                self._abort_if_unique_id_configured(updates={CONF_HOST: host, CONF_PORT: port, CONF_KEY: key})
                return self.async_create_entry(
                    title=str(info.get("name") or NAME),
                    data={CONF_HOST: host, CONF_PORT: port, CONF_KEY: key},
                )
        defaults = user_input or {}
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_HOST, default=defaults.get(CONF_HOST, "")): str,
                    vol.Required(CONF_PORT, default=defaults.get(CONF_PORT, DEFAULT_PORT)): vol.All(
                        vol.Coerce(int), vol.Range(min=1, max=65535)
                    ),
                    vol.Required(CONF_KEY): str,
                }
            ),
            errors=errors,
        )

    # The key was changed on the PC (Make a new key) or removed (Disconnect).
    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reauth_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            key = _clean_key(user_input[CONF_KEY])
            info, error = await self._check(entry.data[CONF_HOST], entry.data[CONF_PORT], key)
            if error:
                errors["base"] = error
            elif entry.unique_id and info["household"] != entry.unique_id:
                errors["base"] = "other_household"
            else:
                return self.async_update_reload_and_abort(entry, data_updates={CONF_KEY: key})
        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema({vol.Required(CONF_KEY): str}),
            description_placeholders={"name": entry.title},
            errors=errors,
        )

    # A new address or port, by hand.
    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            host = user_input[CONF_HOST].strip()
            port = user_input[CONF_PORT]
            info, error = await self._check(host, port, entry.data[CONF_KEY])
            if error:
                errors["base"] = error
            elif entry.unique_id and info["household"] != entry.unique_id:
                errors["base"] = "other_household"
            else:
                return self.async_update_reload_and_abort(entry, data_updates={CONF_HOST: host, CONF_PORT: port})
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_HOST, default=entry.data[CONF_HOST]): str,
                    vol.Required(CONF_PORT, default=entry.data[CONF_PORT]): vol.All(
                        vol.Coerce(int), vol.Range(min=1, max=65535)
                    ),
                }
            ),
            errors=errors,
        )
