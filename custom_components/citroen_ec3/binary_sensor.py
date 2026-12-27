from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_state_change_event

from .const import DOMAIN


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    source = entry.options.get("motor_entity", entry.data.get("motor_entity"))
    if source:
        async_add_entities([CitroenEC3MotorSensor(entry, source)])


class CitroenEC3MotorSensor(BinarySensorEntity):
    _attr_has_entity_name = True
    _attr_name = "Motorstatus"
    _attr_icon = "mdi:engine"

    def __init__(self, entry: ConfigEntry, source_entity: str) -> None:
        self._source_entity = source_entity
        self._attr_unique_id = f"{entry.entry_id}_motor"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Citroën ë-C3",
            manufacturer="Citroën",
            model="ë-C3 44 kWh",
        )

    @property
    def is_on(self) -> bool | None:
        state = self.hass.states.get(self._source_entity)
        if state is None or state.state in ("unknown", "unavailable"):
            return None
        return state.state == "on"

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()

        @callback
        def _state_changed(event) -> None:
            self.async_write_ha_state()

        self.async_on_remove(
            async_track_state_change_event(self.hass, [self._source_entity], _state_changed)
        )
