"""Citroën ë-C3 Home Assistant integration."""

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import DOMAIN

PLATFORMS: list[Platform] = [Platform.SENSOR, Platform.BINARY_SENSOR]
PANEL_URL_PATH = "citroen-ec3"
PANEL_MODULE_URL = "/citroen_ec3/citroen-panel.js"
PANEL_NAME = "citroen-ec3-panel"
DATA_FRONTEND_REGISTERED = "frontend_registered"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up the vehicle entities and the dedicated sidebar panel."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    # Static HTTP routes survive config-entry unloads. Register the route only
    # once per Home Assistant process to avoid duplicate-route errors on reload.
    if not domain_data.get(DATA_FRONTEND_REGISTERED):
        frontend_path = Path(__file__).parent / "frontend"
        await hass.http.async_register_static_paths(
            [
                StaticPathConfig(
                    "/citroen_ec3",
                    str(frontend_path),
                    cache_headers=False,
                )
            ]
        )
        domain_data[DATA_FRONTEND_REGISTERED] = True

    panel_config = {
        "entities": {
            "soc": entry.data.get("soc_entity"),
            "odometer": entry.data.get("odometer_entity"),
            "range": entry.data.get("range_entity"),
            "motor": entry.data.get("motor_entity"),
            "charging_power": entry.data.get("charging_power_entity"),
            "charged_daily": entry.data.get("charged_energy_daily_entity"),
            "charged_monthly": entry.data.get("charged_energy_monthly_entity"),
            "charged_yearly": entry.data.get("charged_energy_yearly_entity"),
        }
    }

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_NAME,
        frontend_url_path=PANEL_URL_PATH,
        module_url=PANEL_MODULE_URL,
        sidebar_title="Citroën ë-C3",
        sidebar_icon="mdi:car-electric",
        config=panel_config,
        require_admin=False,
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload platforms and remove the dedicated panel."""
    manager = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if manager is not None:
        await manager.async_stop()
        hass.data[DOMAIN].pop(entry.entry_id, None)

    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
    return unload_ok
