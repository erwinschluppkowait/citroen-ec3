"""Shared lightweight fixtures for the Citroën ë-C3 integration tests."""
from types import SimpleNamespace

import pytest


@pytest.fixture
def config_entry():
    return SimpleNamespace(
        entry_id="test-entry",
        data={
            "soc_entity": "sensor.soc",
            "odometer_entity": "sensor.odometer",
            "range_entity": "sensor.range",
            "motor_entity": "binary_sensor.motor",
            "charging_power_entity": "sensor.power",
            "charged_energy_daily_entity": "sensor.daily",
            "charged_energy_monthly_entity": "sensor.monthly",
            "charged_energy_yearly_entity": "sensor.yearly",
        },
    )


@pytest.fixture
def fake_hass():
    class States:
        def __init__(self):
            self._states = {}

        def get(self, entity_id):
            return self._states.get(entity_id)

        def set(self, entity_id, value):
            self._states[entity_id] = SimpleNamespace(state=str(value), attributes={})

    class Hass:
        def __init__(self):
            self.states = States()
            self.data = {}
            self.created_tasks = []

        def async_create_task(self, coro):
            import asyncio
            task = asyncio.create_task(coro)
            self.created_tasks.append(task)
            return task

    return Hass()
