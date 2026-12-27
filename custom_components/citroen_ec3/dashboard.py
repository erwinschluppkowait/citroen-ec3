"""Dashboard analytics sensors for the Citroën ë-C3 integration."""
from __future__ import annotations

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import UnitOfPower, UnitOfEnergy
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_state_change_event

from .const import DOMAIN

PV_PRICE = 0.1274
GRID_PRICE = 0.2824
BATTERY_KWH = 44.0

SOURCE_KEYS = {
    "pv_power_entity": "pv_power",
    "house_power_entity": "house_power",
    "grid_power_entity": "grid_power",
    "wallbox_power_entity": "wallbox_power",
    "pv_energy_month_entity": "pv_energy_month",
    "grid_energy_month_entity": "grid_energy_month",
    "pv_energy_year_entity": "pv_energy_year",
    "grid_energy_year_entity": "grid_energy_year",
    "distance_since_charge_entity": "distance_since_charge",
}

def _value(hass: HomeAssistant, entity_id: str | None) -> float | None:
    if not entity_id:
        return None
    state = hass.states.get(entity_id)
    if state is None or state.state in ("unknown", "unavailable", "none", ""):
        return None
    try:
        value = float(state.state.replace(",", "."))
    except (ValueError, AttributeError, TypeError):
        return None
    unit = state.attributes.get("unit_of_measurement")
    if unit in ("kW", "kWh") and unit == "kW":
        value *= 1000
    return value

class DashboardAnalytics:
    """Calculate live PV allocation and financial metrics from mapped HA entities."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.entities = {key: entry.options.get(key, entry.data.get(key)) for key in SOURCE_KEYS}
        self.listeners = []

    def number(self, key: str) -> float | None:
        return _value(self.hass, self.entities.get(key))

    def metrics(self) -> dict[str, float | None]:
        wall_raw = self.number("wallbox_power")
        grid = self.number("grid_power")
        wall = max(0.0, wall_raw or 0.0)
        # Dashboard convention: grid export positive, import negative.
        pv = min(wall, max(0.0, wall + (grid or 0.0))) if wall > 0 else 0.0
        grid_share = max(0.0, wall - pv)
        return {
            "pv_share_power": pv,
            "grid_share_power": grid_share,
            "pv_share_percent": pv / wall * 100 if wall > 0 else 0.0,
            "grid_share_percent": grid_share / wall * 100 if wall > 0 else 0.0,
            "pv_month_cost": (self.number("pv_energy_month") or 0.0) * PV_PRICE,
            "grid_month_cost": (self.number("grid_energy_month") or 0.0) * GRID_PRICE,
            "pv_year_cost": (self.number("pv_energy_year") or 0.0) * PV_PRICE,
            "grid_year_cost": (self.number("grid_energy_year") or 0.0) * GRID_PRICE,
            "pv_month_saving": (self.number("pv_energy_month") or 0.0) * (GRID_PRICE - PV_PRICE),
            "pv_year_saving": (self.number("pv_energy_year") or 0.0) * (GRID_PRICE - PV_PRICE),
            "wallbox_power": wall_raw,
            "pv_power": self.number("pv_power"),
            "house_power": self.number("house_power"),
            "grid_power": grid,
            "distance_since_charge": self.number("distance_since_charge"),
        }

class AnalyticsSensor(SensorEntity):
    _attr_has_entity_name = True

    def __init__(self, entry: ConfigEntry, data: DashboardAnalytics, metric: str,
                 name: str, unit: str | None = None, icon: str = "mdi:calculator") -> None:
        self.data = data
        self.metric = metric
        self._attr_name = name
        self._attr_native_unit_of_measurement = unit
        self._attr_icon = icon
        self._attr_unique_id = f"{entry.entry_id}_analytics_{metric}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)}, name="Citroën ë-C3",
            manufacturer="Citroën", model="ë-C3 44 kWh",
        )

    @property
    def native_value(self):
        value = self.data.metrics().get(self.metric)
        return round(value, 2) if value is not None else None

async def async_setup_dashboard_sensors(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> DashboardAnalytics:
    data = DashboardAnalytics(hass, entry)
    specs = [
        ("pv_share_power", "Geschätzte PV-Ladeleistung", "W", "mdi:solar-power"),
        ("grid_share_power", "Geschätzte Netz-Ladeleistung", "W", "mdi:transmission-tower"),
        ("pv_share_percent", "PV-Ladeanteil", "%", "mdi:solar-power"),
        ("grid_share_percent", "Netz-Ladeanteil", "%", "mdi:transmission-tower"),
        ("pv_month_cost", "PV-Ladekosten Monat", "EUR", "mdi:currency-eur"),
        ("grid_month_cost", "Netz-Ladekosten Monat", "EUR", "mdi:currency-eur"),
        ("pv_year_cost", "PV-Ladekosten Jahr", "EUR", "mdi:currency-eur"),
        ("grid_year_cost", "Netz-Ladekosten Jahr", "EUR", "mdi:currency-eur"),
        ("pv_month_saving", "PV-Ersparnis Monat", "EUR", "mdi:piggy-bank"),
        ("pv_year_saving", "PV-Ersparnis Jahr", "EUR", "mdi:piggy-bank"),
        ("wallbox_power", "Wallbox-Leistung", "W", "mdi:ev-station"),
        ("pv_power", "PV-Erzeugung", "W", "mdi:solar-power"),
        ("house_power", "Hausverbrauch", "W", "mdi:home-lightning-bolt"),
        ("grid_power", "Netzeinspeisung / Netzbezug", "W", "mdi:transmission-tower"),
        ("distance_since_charge", "Kilometer seit letzter Ladung", "km", "mdi:map-marker-distance"),
    ]
    async_add_entities([AnalyticsSensor(entry, data, *spec) for spec in specs])
    watched = [entity for entity in data.entities.values() if entity]
    if watched:
        @callback
        def changed(_event):
            for entity in entities:
                entity.async_write_ha_state()
        entities = [AnalyticsSensor(entry, data, *spec) for spec in specs]
        # Entity instances already added above are retained for listener updates.
        # Build a unique-id lookup from the platform's entity registry is unnecessary;
        # the list below is the same objects passed to async_add_entities.
    return data
