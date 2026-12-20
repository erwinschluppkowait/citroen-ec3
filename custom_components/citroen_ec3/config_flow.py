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
    "charged_energy_daily_entity": ("Heute geladene Energie (optional)", "sensor", False),
    "charged_energy_monthly_entity": ("Diesen Monat geladene Energie (optional)", "sensor", False),
    "charged_energy_yearly_entity": ("Dieses Jahr geladene Energie (optional)", "sensor", False),
}


class CitroenEC3ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            await self.async_set_unique_id(DOMAIN)
            self._abort_if_unique_id_configured()
            return self.async_create_entry(title="Citroën ë-C3", data=user_input)

        schema = {}
        for key, (_label, entity_domain, required) in ENTITY_FIELDS.items():
            field = selector.EntitySelector(
                selector.EntitySelectorConfig(domain=entity_domain, multiple=False)
            )
            schema[vol.Required(key) if required else vol.Optional(key)] = field

        return self.async_show_form(step_id="user", data_schema=vol.Schema(schema))
