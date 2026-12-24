"""Tripbook lifecycle, persistence and statistics tests."""
import asyncio
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.citroen_ec3 import sensor as sensor_module
from custom_components.citroen_ec3.sensor import (
    BATTERY_CAPACITY_KWH,
    TRIP_END_DELAY_SECONDS,
    CitroenEC3TripManager,
    CitroenEC3TripbookSensor,
    CitroenEC3TripStatisticSensor,
)


@pytest.fixture
def manager(fake_hass, config_entry, monkeypatch):
    store = MagicMock()
    store.async_load = AsyncMock(return_value=None)
    store.async_save = AsyncMock()
    monkeypatch.setattr(sensor_module, "Store", MagicMock(return_value=store))
    item = CitroenEC3TripManager(fake_hass, config_entry)
    item.store = store
    return item


@pytest.mark.asyncio
async def test_load_ignores_malformed_storage(manager):
    manager.store.async_load.return_value = {
        "trips": [{"distance_km": 12}, "broken", None],
        "active_trip": ["not", "a", "trip"],
    }
    await manager.async_load()
    assert manager.trips == [{"distance_km": 12}]
    assert manager.active_trip is None


@pytest.mark.asyncio
async def test_trip_starts_and_persists_start_values(manager, fake_hass):
    fake_hass.states.set("sensor.soc", "90")
    fake_hass.states.set("sensor.odometer", "500")
    manager._start_trip()

    assert manager.active_trip["start_soc"] == 90
    assert manager.active_trip["start_odometer"] == 500
    await asyncio.gather(*fake_hass.created_tasks)
    manager.store.async_save.assert_awaited_once()


@pytest.mark.asyncio
async def test_trip_finish_calculates_distance_energy_and_consumption(
    manager, fake_hass, monkeypatch
):
    fake_hass.states.set("sensor.soc", "80")
    fake_hass.states.set("sensor.odometer", "550")
    manager.active_trip = {
        "start_time": "2026-12-20T10:00:00+01:00",
        "start_soc": 90,
        "start_odometer": 500,
    }
    monkeypatch.setattr(sensor_module.dt_util, "now", lambda: sensor_module.dt_util.parse_datetime("2026-12-20T11:00:00+01:00"))
    manager._finish_trip(None)

    trip = manager.trips[-1]
    assert trip["distance_km"] == 50.0
    assert trip["energy_kwh"] == round(10 * BATTERY_CAPACITY_KWH / 100, 2)
    assert trip["consumption_kwh_100km"] == round(trip["energy_kwh"] / 50 * 100, 2)
    assert manager.active_trip is None
    await asyncio.gather(*fake_hass.created_tasks)


def test_motor_off_uses_46_minute_delay(manager, monkeypatch):
    schedule = MagicMock(return_value=lambda: None)
    monkeypatch.setattr(sensor_module, "async_call_later", schedule)
    manager.active_trip = {"start_soc": 90, "start_odometer": 500}
    manager._schedule_end()
    schedule.assert_called_once()
    assert schedule.call_args.args[1] == TRIP_END_DELAY_SECONDS
    assert TRIP_END_DELAY_SECONDS == 46 * 60


def test_statistics_and_tripbook_attributes(manager, config_entry):
    manager.trips = [
        {"distance_km": 20, "energy_kwh": 4.4},
        {"distance_km": 30, "energy_kwh": 6.6},
    ]
    total_distance = CitroenEC3TripStatisticSensor(config_entry, manager, "distance")
    total_energy = CitroenEC3TripStatisticSensor(config_entry, manager, "energy")
    average = CitroenEC3TripStatisticSensor(config_entry, manager, "average")
    last = CitroenEC3TripStatisticSensor(config_entry, manager, "last_distance")
    book = CitroenEC3TripbookSensor(config_entry, manager)

    assert total_distance.native_value == 50
    assert total_energy.native_value == 11
    assert average.native_value == 22
    assert last.native_value == 30
    assert book.native_value == 2
    assert book.extra_state_attributes["fahrt_aktiv"] is False
    assert len(book.extra_state_attributes["fahrten"]) == 2


@pytest.mark.asyncio
async def test_trip_history_is_never_truncated(manager, fake_hass):
    manager.trips = [{"distance_km": float(i)} for i in range(250)]
    fake_hass.states.set("sensor.soc", "89")
    fake_hass.states.set("sensor.odometer", "510")
    manager.active_trip = {
        "start_time": "2026-12-20T10:00:00+01:00",
        "start_soc": 90,
        "start_odometer": 500,
    }
    manager._finish_trip(None)
    assert len(manager.trips) == 251
    assert manager.trips[0]["distance_km"] == 0
    assert manager.trips[-1]["distance_km"] == 10
    await asyncio.gather(*fake_hass.created_tasks)


@pytest.mark.asyncio
async def test_existing_trip_storage_schema_is_loaded_without_data_loss(manager):
    existing = [
        {"date": f"2026-01-{day:02d}T08:00:00+01:00", "distance_km": float(day)}
        for day in range(1, 21)
    ]
    manager.store.async_load.return_value = {
        "trips": existing,
        "active_trip": {"start_time": "2026-12-24T08:00:00+01:00", "start_soc": 90, "start_odometer": 1234},
    }
    await manager.async_load()
    assert manager.trips == existing
    assert manager.active_trip == {
        "start_time": "2026-12-24T08:00:00+01:00", "start_soc": 90, "start_odometer": 1234
    }


@pytest.mark.asyncio
async def test_save_uses_independent_snapshots_and_flushes_on_stop(manager, fake_hass):
    manager.trips = [{"distance_km": 10}]
    manager._save_and_update()
    manager.trips.append({"distance_km": 20})
    manager._save_and_update()
    await manager.async_stop()
    assert manager.store.async_save.await_count == 2
    first = manager.store.async_save.await_args_list[0].args[0]
    second = manager.store.async_save.await_args_list[1].args[0]
    assert first["trips"] == [{"distance_km": 10}]
    assert second["trips"] == [{"distance_km": 10}, {"distance_km": 20}]

@pytest.mark.asyncio
async def test_trip_captures_start_end_and_average_temperature(manager, fake_hass):
    fake_hass.states.set("sensor.soc", "90")
    fake_hass.states.set("sensor.odometer", "500")
    fake_hass.states.set("sensor.auto_ec3_temperatur", "4")
    manager._start_trip()
    assert manager.active_trip["start_temperature"] == 4

    fake_hass.states.set("sensor.soc", "80")
    fake_hass.states.set("sensor.odometer", "510")
    fake_hass.states.set("sensor.auto_ec3_temperatur", "8")
    manager._finish_trip(None)

    trip = manager.trips[-1]
    assert trip["start_temperature"] == 4
    assert trip["end_temperature"] == 8
    assert trip["average_temperature"] == 6
    await asyncio.gather(*fake_hass.created_tasks)


@pytest.mark.asyncio
async def test_trip_temperature_is_optional(manager, fake_hass):
    fake_hass.states.set("sensor.soc", "90")
    fake_hass.states.set("sensor.odometer", "500")
    manager._start_trip()
    assert manager.active_trip["start_temperature"] is None

    fake_hass.states.set("sensor.soc", "80")
    fake_hass.states.set("sensor.odometer", "510")
    manager._finish_trip(None)
    assert manager.trips[-1]["average_temperature"] is None
    await asyncio.gather(*fake_hass.created_tasks)
