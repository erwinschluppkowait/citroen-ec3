"""Citroën ë-C3 Home Assistant integration."""

from pathlib import Path

from homeassistant.components import panel_custom
from homeassistant.components.frontend import async_remove_panel
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN

PLATFORMS: list[Platform] = [Platform.SENSOR, Platform.BINARY_SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PANEL_URL_PATH = "citroen-ec3"
PANEL_STATIC_URL = "/citroen_ec3"
PANEL_MODULE_URL = f"{PANEL_STATIC_URL}/citroen-panel.js?v=0.5.0-beta.1"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the panel static files once during integration setup."""
    frontend_path = Path(__file__).parent / "frontend"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(PANEL_STATIC_URL, str(frontend_path), cache_headers=False)]
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up vehicle entities and the dedicated sidebar panel."""
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    panel_config = {
        "entities": {
            "soc": entry.options.get("soc_entity", entry.data.get("soc_entity")),
            "odometer": entry.options.get("odometer_entity", entry.data.get("odometer_entity")),
            "range": entry.options.get("range_entity", entry.data.get("range_entity")),
            "motor": entry.options.get("motor_entity", entry.data.get("motor_entity")),
            "charging_power": entry.options.get("charging_power_entity", entry.data.get("charging_power_entity")),
            "temperature": entry.options.get("temperature_entity", entry.data.get("temperature_entity", "sensor.auto_ec3_temperatur")),
            "location": entry.options.get("location_entity", entry.data.get("location_entity")),
            "charged_daily": entry.options.get("charged_energy_daily_entity", entry.data.get("charged_energy_daily_entity")),
            "charged_monthly": entry.options.get("charged_energy_monthly_entity", entry.data.get("charged_energy_monthly_entity")),
            "charged_yearly": entry.options.get("charged_energy_yearly_entity", entry.data.get("charged_energy_yearly_entity")),
            "distance_since_charge": entry.options.get("distance_since_charge_entity", entry.data.get("distance_since_charge_entity")),
            "pv_power": entry.options.get("pv_power_entity", entry.data.get("pv_power_entity")),
            "house_power": entry.options.get("house_power_entity", entry.data.get("house_power_entity")),
            "grid_power": entry.options.get("grid_power_entity", entry.data.get("grid_power_entity")),
            "wallbox_power": entry.options.get("wallbox_power_entity", entry.data.get("wallbox_power_entity")),
            "pv_energy_month": entry.options.get("pv_energy_month_entity", entry.data.get("pv_energy_month_entity")),
            "grid_energy_month": entry.options.get("grid_energy_month_entity", entry.data.get("grid_energy_month_entity")),
            "pv_energy_year": entry.options.get("pv_energy_year_entity", entry.data.get("pv_energy_year_entity")),
            "grid_energy_year": entry.options.get("grid_energy_year_entity", entry.data.get("grid_energy_year_entity")),
        }
    }
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="citroen-ec3-panel",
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
        async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
    return unload_ok
