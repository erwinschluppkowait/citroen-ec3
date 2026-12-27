from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.helpers import selector

from .const import DOMAIN

ENTITY_FIELDS = {
    "soc_entity": ("Akkuladestand (SOC)", "sensor", True),
    "odometer_entity": ("Kilometerstand", "sensor", True),
    "range_entity": ("Reichweite", "sensor", True),
    "motor_entity": ("Motorstatus", "binary_sensor", True),
    "charging_power_entity": ("Ladeleistung", "sensor", True),
    "temperature_entity": ("Außentemperatur (optional)", "sensor", False),
    "location_entity": ("Fahrzeugstandort (optional)", "device_tracker", False),
    "charged_energy_daily_entity": ("Heute geladene Energie (optional)", "sensor", False),
    "charged_energy_monthly_entity": ("Diesen Monat geladene Energie (optional)", "sensor", False),
    "charged_energy_yearly_entity": ("Dieses Jahr geladene Energie (optional)", "sensor", False),
    "distance_since_charge_entity": ("Kilometer seit letzter Ladung (optional)", "sensor", False),
    "pv_power_entity": ("PV-Erzeugungsleistung (optional)", "sensor", False),
    "house_power_entity": ("Hausverbrauch (optional)", "sensor", False),
    "grid_power_entity": ("Netzeinspeisung (+) / Netzbezug (-) (optional)", "sensor", False),
    "wallbox_power_entity": ("Wallbox-Ladeleistung (optional)", "sensor", False),
    "pv_energy_month_entity": ("PV-Ladeenergie Monat (optional)", "sensor", False),
    "grid_energy_month_entity": ("Netz-Ladeenergie Monat (optional)", "sensor", False),
    "pv_energy_year_entity": ("PV-Ladeenergie Jahr (optional)", "sensor", False),
    "grid_energy_year_entity": ("Netz-Ladeenergie Jahr (optional)", "sensor", False),
}


def _entity_schema(current: dict[str, Any]) -> vol.Schema:
    schema = {}
    for key, (_label, entity_domain, required) in ENTITY_FIELDS.items():
        field = selector.EntitySelector(
            selector.EntitySelectorConfig(domain=entity_domain, multiple=False)
        )
        default = current.get(key)
        if required:
            marker = vol.Required(key, default=default) if default else vol.Required(key)
        else:
            marker = vol.Optional(key, default=default) if default else vol.Optional(key)
        schema[marker] = field
    return vol.Schema(schema)


class CitroenEC3ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            await self.async_set_unique_id(DOMAIN)
            self._abort_if_unique_id_configured()
            return self.async_create_entry(title="Citroën ë-C3", data=user_input)
        return self.async_show_form(
            step_id="user",
            data_schema=_entity_schema({}),
        )

    @staticmethod
    def async_get_options_flow(config_entry):
        return CitroenEC3OptionsFlow(config_entry)


class CitroenEC3OptionsFlow(config_entries.OptionsFlow):
    """Allow entity mappings to be corrected without removing the integration."""

    def __init__(self, config_entry):
        self.config_entry = config_entry

    async def async_step_init(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            self.hass.config_entries.async_update_entry(
                self.config_entry, options=user_input
            )
            await self.hass.config_entries.async_reload(self.config_entry.entry_id)
            return self.async_create_entry(title="", data=user_input)

        current = {**self.config_entry.data, **self.config_entry.options}
        return self.async_show_form(
            step_id="init",
            data_schema=_entity_schema(current),
        )
