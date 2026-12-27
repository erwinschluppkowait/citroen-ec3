import asyncio
import copy
import logging
from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorDeviceClass, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import PERCENTAGE, UnitOfLength, UnitOfPower, UnitOfEnergy
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_state_change_event, async_call_later
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .dashboard import async_setup_dashboard_sensors

_LOGGER = logging.getLogger(__name__)

TRIP_END_DELAY_SECONDS = 46 * 60
BATTERY_CAPACITY_KWH = 44.0
STORAGE_VERSION = 1


SENSOR_CONFIG = (
    ("soc_entity", "Akkuladestand", "soc", SensorDeviceClass.BATTERY, PERCENTAGE, SensorStateClass.MEASUREMENT),
    ("odometer_entity", "Kilometerstand", "odometer", SensorDeviceClass.DISTANCE, UnitOfLength.KILOMETERS, SensorStateClass.TOTAL_INCREASING),
    ("range_entity", "Reichweite", "range", SensorDeviceClass.DISTANCE, UnitOfLength.KILOMETERS, SensorStateClass.MEASUREMENT),
    ("charging_power_entity", "Ladeleistung", "charging_power", SensorDeviceClass.POWER, UnitOfPower.WATT, SensorStateClass.MEASUREMENT),
    ("charged_energy_daily_entity", "Heute geladene Energie", "charged_daily", SensorDeviceClass.ENERGY, UnitOfEnergy.KILO_WATT_HOUR, SensorStateClass.TOTAL),
    ("charged_energy_monthly_entity", "Diesen Monat geladene Energie", "charged_monthly", SensorDeviceClass.ENERGY, UnitOfEnergy.KILO_WATT_HOUR, SensorStateClass.TOTAL),
    ("charged_energy_yearly_entity", "Dieses Jahr geladene Energie", "charged_yearly", SensorDeviceClass.ENERGY, UnitOfEnergy.KILO_WATT_HOUR, SensorStateClass.TOTAL),
)


def _number(hass: HomeAssistant, entity_id: str) -> float | None:
    state = hass.states.get(entity_id)
    if state is None or state.state in ("unknown", "unavailable", "none"):
        return None
    try:
        return float(state.state.replace(",", "."))
    except (ValueError, AttributeError, TypeError):
        return None


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    entities = []
    for key, name, suffix, device_class, unit, state_class in SENSOR_CONFIG:
        source_entity = entry.options.get(key, entry.data.get(key))
        if source_entity:
            entities.append(CitroenEC3Sensor(entry, source_entity, name, suffix, device_class, unit, state_class))

    trip_manager = CitroenEC3TripManager(hass, entry)
    await trip_manager.async_load()
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = trip_manager
    entities.append(CitroenEC3TripbookSensor(entry, trip_manager))
    entities.extend(CitroenEC3TripStatisticSensor(entry, trip_manager, metric) for metric in TRIP_STATISTICS)
    async_add_entities(entities)
    analytics = await async_setup_dashboard_sensors(hass, entry, async_add_entities)
    trip_manager._listeners.extend(analytics.listeners)
    await trip_manager.async_start()


class CitroenEC3Sensor(SensorEntity):
    _attr_has_entity_name = True

    def __init__(
        self,
        entry: ConfigEntry,
        source_entity: str,
        name: str,
        suffix: str,
        device_class: SensorDeviceClass,
        unit: str,
        state_class: SensorStateClass,
    ) -> None:
        self._source_entity = source_entity
        self._attr_name = name
        self._attr_unique_id = f"{entry.entry_id}_{suffix}"
        self._attr_device_class = device_class
        self._attr_native_unit_of_measurement = unit
        self._attr_state_class = state_class
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Citroën ë-C3",
            manufacturer="Citroën",
            model="ë-C3 44 kWh",
        )

    @property
    def native_value(self) -> float | None:
        state = self.hass.states.get(self._source_entity)
        if state is None or state.state in ("unknown", "unavailable"):
            return None
        try:
            return float(state.state.replace(",", "."))
        except (ValueError, AttributeError, TypeError):
            return None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()

        @callback
        def _state_changed(event) -> None:
            self.async_write_ha_state()

        self.async_on_remove(
            async_track_state_change_event(self.hass, [self._source_entity], _state_changed)
        )


class CitroenEC3TripManager:
    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.store = Store(hass, STORAGE_VERSION, f"{DOMAIN}_{entry.entry_id}_trips")
        self.trips: list[dict[str, Any]] = []
        self.active_trip: dict[str, Any] | None = None
        self._cancel_end = None
        self._listeners = []
        self.entity: CitroenEC3TripbookSensor | None = None
        self._save_lock = asyncio.Lock()
        self._save_task: asyncio.Task | None = None

    async def async_load(self) -> None:
        data = await self.store.async_load()
        if not isinstance(data, dict):
            return
        # Keep the existing Store key and schema version: this reads the history
        # written by previous beta versions without resetting or migrating it away.
        stored_trips = data.get("trips", data.get("fahrten", []))
        self.trips = (
            [trip for trip in stored_trips if isinstance(trip, dict)]
            if isinstance(stored_trips, list)
            else []
        )
        active_trip = data.get("active_trip")
        self.active_trip = active_trip if isinstance(active_trip, dict) else None

    async def async_start(self) -> None:
        motor = getattr(self.entry, "options", {}).get("motor_entity", self.entry.data.get("motor_entity"))
        if motor:
            self._listeners.append(async_track_state_change_event(self.hass, [motor], self._motor_changed))
            # Nach einem HA-Neustart eine gespeicherte Fahrt sauber fortsetzen.
            # Ist der Motor bereits aus, läuft die normale 46-Minuten-Abschlussfrist erneut.
            motor_state = self.hass.states.get(motor)
            if self.active_trip is not None and motor_state is not None and motor_state.state == "off":
                self._schedule_end()

    async def async_stop(self) -> None:
        for remove in self._listeners:
            remove()
        self._listeners.clear()
        if self._cancel_end:
            self._cancel_end()
            self._cancel_end = None
        if self._save_task is not None:
            await self._save_task

    @callback
    def _motor_changed(self, event) -> None:
        new_state = event.data.get("new_state")
        old_state = event.data.get("old_state")
        if new_state is None or new_state.state in ("unknown", "unavailable"):
            return
        if new_state.state == "on" and (old_state is None or old_state.state != "on"):
            self._start_trip()
        elif new_state.state == "off" and old_state is not None and old_state.state == "on":
            self._schedule_end()

    def _start_trip(self) -> None:
        if self._cancel_end:
            self._cancel_end()
            self._cancel_end = None
        if self.active_trip is not None:
            return
        soc_id = getattr(self.entry, "options", {}).get("soc_entity", self.entry.data.get("soc_entity"))
        odo_id = getattr(self.entry, "options", {}).get("odometer_entity", self.entry.data.get("odometer_entity"))
        if not soc_id or not odo_id:
            return
        soc = _number(self.hass, soc_id)
        odo = _number(self.hass, odo_id)
        if soc is None or odo is None:
            return
        temperature_id = getattr(self.entry, "options", {}).get("temperature_entity", self.entry.data.get("temperature_entity", "sensor.auto_ec3_temperatur"))
        temperature = _number(self.hass, temperature_id) if temperature_id else None
        self.active_trip = {
            "start_time": dt_util.now().isoformat(),
            "start_soc": soc,
            "start_odometer": odo,
            "start_temperature": temperature,
        }
        self._save_and_update()

    @callback
    def _schedule_end(self) -> None:
        if self.active_trip is None:
            return
        if self._cancel_end:
            self._cancel_end()
        self._cancel_end = async_call_later(
            self.hass, TRIP_END_DELAY_SECONDS, self._finish_trip
        )

    @callback
    def _finish_trip(self, _now) -> None:
        self._cancel_end = None
        if self.active_trip is None:
            return
        # A delayed finish is cancelled automatically if the motor turns on again.
        soc_id = getattr(self.entry, "options", {}).get("soc_entity", self.entry.data.get("soc_entity"))
        soc = _number(self.hass, soc_id)
        odo_id = getattr(self.entry, "options", {}).get("odometer_entity", self.entry.data.get("odometer_entity"))
        odo = _number(self.hass, odo_id)
        start = self.active_trip
        # Bei vorübergehend nicht verfügbaren Fahrzeugdaten nichts verwerfen.
        # Die aktive Fahrt bleibt gespeichert und kann später erneut abgeschlossen werden.
        if soc is None or odo is None:
            self.active_trip["abschluss_fehler"] = "SOC oder Kilometerstand derzeit nicht verfügbar"
            self._save_and_update()
            self._schedule_end()
            return
        distance = max(0.0, odo - float(start["start_odometer"]))
        soc_used = max(0.0, float(start["start_soc"]) - soc)
        energy = soc_used * BATTERY_CAPACITY_KWH / 100.0
        consumption = energy / distance * 100.0 if distance > 0 else 0.0
        end_time = dt_util.now()
        try:
            start_time = dt_util.parse_datetime(start["start_time"])
            duration_minutes = round((end_time - start_time).total_seconds() / 60) if start_time else None
        except (TypeError, ValueError):
            duration_minutes = None
        temperature_id = getattr(self.entry, "options", {}).get("temperature_entity", self.entry.data.get("temperature_entity", "sensor.auto_ec3_temperatur"))
        end_temperature = _number(self.hass, temperature_id) if temperature_id else None
        start_temperature = start.get("start_temperature")
        average_temperature = (
            (float(start_temperature) + end_temperature) / 2
            if start_temperature is not None and end_temperature is not None
            else start_temperature if start_temperature is not None else end_temperature
        )
        trip = {
            "date": start["start_time"],
            "end_time": end_time.isoformat(),
            "start_temperature": start_temperature,
            "end_temperature": end_temperature,
            "average_temperature": round(average_temperature, 1) if average_temperature is not None else None,
            "duration_minutes": duration_minutes,
            "start_odometer": round(float(start["start_odometer"]), 1),
            "end_odometer": round(odo, 1),
            "start_soc": round(float(start["start_soc"]), 1),
            "end_soc": round(soc, 1),
            "distance_km": round(distance, 1),
            "energy_kwh": round(energy, 2),
            "consumption_kwh_100km": round(consumption, 2),
            "energy_method": "Schätzung aus SOC-Differenz und 44-kWh-Akkukapazität",
        }
        if distance > 0:
            # Never silently discard older trips: the internal Store is the
            # authoritative long-term history and CSV export reads this full list.
            self.trips.append(trip)
        self.active_trip = None
        self._save_and_update()

    def _save_and_update(self) -> None:
        # Snapshot mutable state before scheduling the write. Serialize Store
        # writes so a slower earlier write cannot overwrite a newer snapshot.
        snapshot = {
            "trips": copy.deepcopy(self.trips),
            "active_trip": copy.deepcopy(self.active_trip),
        }
        self._save_task = self.hass.async_create_task(self._async_save(snapshot))
        if self.entity:
            self.entity.async_write_ha_state()
        for statistic in getattr(self, "statistics_entities", []):
            statistic.async_write_ha_state()

    async def _async_save(self, snapshot: dict[str, Any]) -> None:
        try:
            async with self._save_lock:
                await self.store.async_save(snapshot)
        except Exception:
            _LOGGER.exception("Fahrtenbuch konnte nicht dauerhaft gespeichert werden")
            raise


TRIP_STATISTICS = {
    "distance": ("Gefahrene Kilometer (gespeicherte Fahrten)", "mdi:map-marker-distance", UnitOfLength.KILOMETERS),
    "energy": ("Geschätzte Energie (gespeicherte Fahrten)", "mdi:lightning-bolt", UnitOfEnergy.KILO_WATT_HOUR),
    "average": ("Durchschnittsverbrauch (gespeicherte Fahrten)", "mdi:chart-line", "kWh/100 km"),
    "last_distance": ("Strecke letzte Fahrt", "mdi:map-marker-check", UnitOfLength.KILOMETERS),
    "count": ("Anzahl gespeicherter Fahrten", "mdi:counter", None),
    "total_cost": ("Rechnerische Fahrkosten gesamt", "mdi:currency-eur", "EUR"),
    "cost_per_100": ("Rechnerische Kosten je 100 km", "mdi:currency-eur", "EUR/100 km"),
    "last10_average": ("Durchschnitt letzte 10 Fahrten", "mdi:chart-line", "kWh/100 km"),
    "min_consumption": ("Niedrigster Fahrtverbrauch", "mdi:trending-down", "kWh/100 km"),
    "max_consumption": ("Höchster Fahrtverbrauch", "mdi:trending-up", "kWh/100 km"),
    "range_80": ("Reichweite bei 80 Prozent", "mdi:map-marker-distance", UnitOfLength.KILOMETERS),
    "range_100": ("Reichweite bei 100 Prozent", "mdi:map-marker-distance", UnitOfLength.KILOMETERS),
    "range_current": ("Reichweite aktueller SOC", "mdi:map-marker-distance", UnitOfLength.KILOMETERS),
    "range_winter": ("Winterreichweite aktueller SOC", "mdi:snowflake", UnitOfLength.KILOMETERS),
}


class CitroenEC3TripStatisticSensor(SensorEntity):
    _attr_has_entity_name = True

    def __init__(self, entry: ConfigEntry, manager: CitroenEC3TripManager, metric: str) -> None:
        self.manager = manager
        self.metric = metric
        name, icon, unit = TRIP_STATISTICS[metric]
        self._attr_name = name
        self._attr_icon = icon
        self._attr_native_unit_of_measurement = unit
        self._attr_unique_id = f"{entry.entry_id}_trip_{metric}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Citroën ë-C3",
            manufacturer="Citroën",
            model="ë-C3 44 kWh",
        )
        manager.statistics_entities = getattr(manager, "statistics_entities", []) + [self]

    @property
    def native_value(self) -> float:
        trips = self.manager.trips
        if self.metric == "distance":
            return round(sum(float(t.get("distance_km", 0) or 0) for t in trips), 1)
        if self.metric == "energy":
            return round(sum(float(t.get("energy_kwh", 0) or 0) for t in trips), 2)
        if self.metric == "last_distance":
            return round(float(trips[-1].get("distance_km", 0) or 0), 1) if trips else 0
        if self.metric == "count":
            return len(trips)
        distance = sum(float(t.get("distance_km", 0) or 0) for t in trips)
        energy = sum(float(t.get("energy_kwh", 0) or 0) for t in trips)
        average = energy / distance * 100 if distance > 0 else 0
        if self.metric == "total_cost":
            return round(energy * 0.2824, 2)
        if self.metric == "cost_per_100":
            return round(average * 0.2824, 2)
        if self.metric == "last10_average":
            recent = trips[-10:]
            recent_km = sum(float(t.get("distance_km", 0) or 0) for t in recent)
            recent_kwh = sum(float(t.get("energy_kwh", 0) or 0) for t in recent)
            return round(recent_kwh / recent_km * 100, 2) if recent_km > 0 else 0
        rates = [
            float(t.get("energy_kwh", 0) or 0) / float(t.get("distance_km", 0) or 0) * 100
            for t in trips if float(t.get("distance_km", 0) or 0) > 0
        ]
        if self.metric == "min_consumption":
            return round(min(rates), 2) if rates else 0
        if self.metric == "max_consumption":
            return round(max(rates), 2) if rates else 0
        if self.metric in ("range_80", "range_100", "range_current", "range_winter"):
            if average <= 0:
                return 0
            soc = 100.0
            if self.metric in ("range_current", "range_winter"):
                soc_entity = getattr(self.manager.entry, "options", {}).get("soc_entity", self.manager.entry.data.get("soc_entity"))
                soc = _number(self.manager.hass, soc_entity) if soc_entity else None
                if soc is None:
                    return 0
            if self.metric == "range_80":
                soc = 80.0
            factor = 1.2 if self.metric == "range_winter" else 1.0
            return round(BATTERY_CAPACITY_KWH * soc / 100 / (average * factor) * 100, 0)
        return round(average, 2)


class CitroenEC3TripbookSensor(SensorEntity):
    _attr_has_entity_name = True
    _attr_name = "Fahrtenbuch"
    _attr_icon = "mdi:book-car"

    def __init__(self, entry: ConfigEntry, manager: CitroenEC3TripManager) -> None:
        self.manager = manager
        manager.entity = self
        self._attr_unique_id = f"{entry.entry_id}_tripbook"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Citroën ë-C3",
            manufacturer="Citroën",
            model="ë-C3 44 kWh",
        )

    @property
    def native_value(self) -> int:
        return len(self.manager.trips)

    @property
    def extra_state_attributes(self):
        return {
            "fahrt_aktiv": self.manager.active_trip is not None,
            "aktuelle_fahrt": self.manager.active_trip,
            "letzte_fahrt": self.manager.trips[-1] if self.manager.trips else None,
            "fahrten": self.manager.trips,
            "hinweis": "Fahrtende wird 46 Minuten nach Motor-Aus abgeschlossen. Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und 44-kWh-Akkukapazität. Bei HA-Neustart wird eine gespeicherte Fahrt fortgesetzt.",
        }
