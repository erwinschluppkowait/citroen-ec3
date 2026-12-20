"""Tests for source sensors and the motor binary sensor."""
from homeassistant.components.sensor import SensorDeviceClass, SensorStateClass
from homeassistant.const import PERCENTAGE

from custom_components.citroen_ec3.sensor import CitroenEC3Sensor, _number
from custom_components.citroen_ec3.binary_sensor import CitroenEC3MotorSensor


def test_number_parses_decimal_comma_and_invalid_states(fake_hass):
    fake_hass.states.set("sensor.soc", "87,5")
    assert _number(fake_hass, "sensor.soc") == 87.5

    for value in ("unknown", "unavailable", "none", "not-a-number"):
        fake_hass.states.set("sensor.soc", value)
        assert _number(fake_hass, "sensor.soc") is None

    assert _number(fake_hass, "sensor.missing") is None


def test_numeric_sensor_returns_float_and_handles_unavailable(fake_hass, config_entry):
    sensor = CitroenEC3Sensor(
        config_entry, "sensor.soc", "Akkuladestand", "soc",
        SensorDeviceClass.BATTERY, PERCENTAGE, SensorStateClass.MEASUREMENT,
    )
    sensor.hass = fake_hass
    fake_hass.states.set("sensor.soc", "91")
    assert sensor.native_value == 91.0
    assert isinstance(sensor.native_value, float)

    fake_hass.states.set("sensor.soc", "unavailable")
    assert sensor.native_value is None
    fake_hass.states.set("sensor.soc", "bad-value")
    assert sensor.native_value is None


def test_motor_binary_sensor_states(fake_hass, config_entry):
    sensor = CitroenEC3MotorSensor(config_entry, "binary_sensor.motor")
    sensor.hass = fake_hass

    assert sensor.is_on is None
    fake_hass.states.set("binary_sensor.motor", "on")
    assert sensor.is_on is True
    fake_hass.states.set("binary_sensor.motor", "off")
    assert sensor.is_on is False
    fake_hass.states.set("binary_sensor.motor", "unavailable")
    assert sensor.is_on is None
