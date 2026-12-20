"""Setting up: found by mDNS (main PCs only) or by hand; a new key; a new address; a moved main PC is followed."""

from ipaddress import ip_address

from custom_components.kitchensmith.const import CONF_KEY, DOMAIN
from homeassistant.config_entries import SOURCE_USER, SOURCE_ZEROCONF
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo

from .conftest import HOST, HOUSEHOLD, KEY


def _found(role="master", hh=HOUSEHOLD, address="192.0.2.20", port=5000) -> ZeroconfServiceInfo:
    return ZeroconfServiceInfo(
        ip_address=ip_address(address),
        ip_addresses=[ip_address("fe80::1"), ip_address(address)],
        port=port,
        hostname="kitchen-pc.local.",
        type="_kitchensmith._tcp.local.",
        name="KITCHEN-PC._kitchensmith._tcp.local.",
        properties={"v": "1", "role": role, "hh": hh, "since": "1", "id": "abc", "app": "2.0.6"},
    )


async def test_a_main_pc_found_on_the_network_needs_only_its_key(hass: HomeAssistant, fake_pc):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_ZEROCONF}, data=_found())
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "zeroconf_confirm"
    assert result["description_placeholders"] == {"name": "KITCHEN-PC"}

    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_KEY: "wrong" * 5})
    assert result["errors"] == {"base": "invalid_auth"}

    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_KEY: f"  {KEY} "})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "KITCHEN-PC"
    assert result["data"] == {CONF_HOST: "192.0.2.20", CONF_PORT: 5000, CONF_KEY: KEY}
    assert result["result"].unique_id == HOUSEHOLD


async def test_a_client_pc_is_never_offered(hass: HomeAssistant, fake_pc):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_ZEROCONF}, data=_found(role="client"))
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "not_main_pc"
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_ZEROCONF}, data=_found(hh="nothex"))
    assert result["reason"] == "not_kitchensmith"


async def test_a_new_main_pc_of_the_household_is_followed(hass: HomeAssistant, fake_pc, loaded):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_ZEROCONF}, data=_found(address="192.0.2.30", port=5005)
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"
    assert loaded.data[CONF_HOST] == "192.0.2.30"
    assert loaded.data[CONF_PORT] == 5005
    assert loaded.data[CONF_KEY] == KEY


async def test_a_key_from_another_household_is_refused(hass: HomeAssistant, fake_pc):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_ZEROCONF}, data=_found(hh="ffffffffffffffff")
    )
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_KEY: KEY})
    assert result["errors"] == {"base": "other_household"}


async def test_added_by_hand(hass: HomeAssistant, fake_pc):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["step_id"] == "user"
    fake_pc.up = False
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST, CONF_PORT: 5000, CONF_KEY: KEY})
    assert result["errors"] == {"base": "cannot_connect"}
    fake_pc.up = True
    fake_pc.main = False
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST, CONF_PORT: 5000, CONF_KEY: KEY})
    assert result["errors"] == {"base": "not_main_pc"}
    fake_pc.main = True
    fake_pc.key = None
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST, CONF_PORT: 5000, CONF_KEY: KEY})
    assert result["errors"] == {"base": "not_set_up"}
    fake_pc.key = KEY
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: f" {HOST} ", CONF_PORT: 5000, CONF_KEY: KEY})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_HOST] == HOST
    assert result["result"].unique_id == HOUSEHOLD


async def test_a_short_key_is_refused_without_asking_the_pc(hass: HomeAssistant, fake_pc):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST, CONF_PORT: 5000, CONF_KEY: "short"})
    assert result["errors"] == {"base": "invalid_auth"}
    assert fake_pc.calls == []


async def test_a_new_key_after_make_a_new_key(hass: HomeAssistant, fake_pc, loaded):
    fake_pc.key = "f" * 32
    result = await loaded.start_reauth_flow(hass)
    assert result["step_id"] == "reauth_confirm"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_KEY: KEY})
    assert result["errors"] == {"base": "invalid_auth"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_KEY: "f" * 32})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reauth_successful"
    assert loaded.data[CONF_KEY] == "f" * 32


async def test_a_new_address_by_hand(hass: HomeAssistant, fake_pc, loaded):
    result = await loaded.start_reconfigure_flow(hass)
    assert result["step_id"] == "reconfigure"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: "new-pc.local", CONF_PORT: 5002})
    assert result["reason"] == "reconfigure_successful"
    assert loaded.data[CONF_HOST] == "new-pc.local"
    assert loaded.data[CONF_PORT] == 5002
