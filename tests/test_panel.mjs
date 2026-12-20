import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

class FakeElement {
  constructor() { this.shadowRoot = null; }
  attachShadow() { this.shadowRoot = { innerHTML: "" }; return this.shadowRoot; }
}
const registry = new Map();
const context = {
  HTMLElement: FakeElement,
  customElements: {
    get: (name) => registry.get(name),
    define: (name, value) => registry.set(name, value),
  },
  Intl,
};
vm.runInNewContext(
  fs.readFileSync("custom_components/citroen_ec3/frontend/citroen-panel.js", "utf8"),
  context,
);
const Panel = registry.get("citroen-ec3-panel");
assert.ok(Panel, "custom panel element is registered");

const panel = new Panel();
panel.panel = { config: { entities: {
  soc: "sensor.soc",
  range: "sensor.range",
  odometer: "sensor.odo",
  motor: "binary_sensor.motor",
  charging_power: "sensor.power",
  charged_daily: "sensor.daily",
  charged_monthly: "sensor.monthly",
  charged_yearly: "sensor.yearly",
} } };
panel.hass = { states: {
  "sensor.soc": { state: "87.5", attributes: {} },
  "sensor.range": { state: "245", attributes: {} },
  "sensor.odo": { state: "1234", attributes: {} },
  "binary_sensor.motor": { state: "on", attributes: {} },
  "sensor.power": { state: "1.0", attributes: { unit_of_measurement: "W" } },
  "sensor.daily": { state: "0.01", attributes: { unit_of_measurement: "kWh" } },
  "sensor.monthly": { state: "0.03", attributes: { unit_of_measurement: "kWh" } },
  "sensor.yearly": { state: "0.03", attributes: { unit_of_measurement: "kWh" } },
} };
const html = panel.shadowRoot.innerHTML;
for (const expected of ["Citroën ë-C3", "Fahrzeug aktiv", "Akkuladestand", "Reichweite", "Kilometerstand", "Ladeleistung", "Geladene Energie"]) {
  assert.ok(html.includes(expected), `panel contains: ${expected}`);
}
assert.ok(html.includes("87,5"), "numbers are formatted using German locale");
assert.match(html, />1\\s*<span class="unit">\\s*W<\\/span>/, "charging power value and unit are displayed");
assert.ok(html.includes("0,01"), "small daily energy values are not rounded to zero");
assert.ok((html.match(/0,03/g) || []).length >= 2, "monthly and yearly energy values retain two decimals");

panel.hass = { states: {
  "sensor.soc": { state: "unavailable", attributes: {} },
  "binary_sensor.motor": { state: "off", attributes: {} },
} };
assert.ok(panel.shadowRoot.innerHTML.includes("Nicht verfügbar"));
assert.ok(panel.shadowRoot.innerHTML.includes("Fahrzeug ausgeschaltet"));
console.log("Sidebar panel tests passed");
