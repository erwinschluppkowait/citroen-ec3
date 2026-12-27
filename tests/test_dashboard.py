"""PV allocation and charging-cost analytics tests."""
import pytest\n\nfrom custom_components.citroen_ec3.dashboard import DashboardAnalytics, PV_PRICE, GRID_PRICE


def test_pv_and_grid_allocation_uses_export_positive_convention(fake_hass, config_entry):
    config_entry.data.update({
        "wallbox_power_entity": "sensor.wallbox",
        "grid_power_entity": "sensor.grid",
    })
    fake_hass.states.set("sensor.wallbox", "3000")
    fake_hass.states.set("sensor.grid", "-2000")
    data = DashboardAnalytics(fake_hass, config_entry)
    values = data.metrics()
    assert values["pv_share_power"] == 1000
    assert values["grid_share_power"] == 2000
    assert values["pv_share_percent"] == pytest.approx(100 / 3)
    assert values["grid_share_percent"] == pytest.approx(200 / 3)


def test_pv_cost_and_savings_use_dashboard_prices(fake_hass, config_entry):
    config_entry.data.update({
        "pv_energy_month_entity": "sensor.pv_month",
        "grid_energy_month_entity": "sensor.grid_month",
        "pv_energy_year_entity": "sensor.pv_year",
        "grid_energy_year_entity": "sensor.grid_year",
    })
    fake_hass.states.set("sensor.pv_month", "10")
    fake_hass.states.set("sensor.grid_month", "20")
    fake_hass.states.set("sensor.pv_year", "100")
    fake_hass.states.set("sensor.grid_year", "200")
    values = DashboardAnalytics(fake_hass, config_entry).metrics()
    assert values["pv_month_cost"] == 10 * PV_PRICE
    assert values["grid_month_cost"] == 20 * GRID_PRICE
    assert values["pv_month_saving"] == 10 * (GRID_PRICE - PV_PRICE)
    assert values["pv_year_saving"] == 100 * (GRID_PRICE - PV_PRICE)


def test_missing_sources_are_safe(fake_hass, config_entry):
    values = DashboardAnalytics(fake_hass, config_entry).metrics()
    assert values["pv_share_power"] == 0
    assert values["grid_share_power"] == 0
    assert values["pv_share_percent"] == 0
    assert values["pv_month_saving"] == 0
