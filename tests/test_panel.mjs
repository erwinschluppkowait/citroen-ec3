import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

class FakeElement {
  constructor() { this.shadowRoot = null; }
  attachShadow() {
    this.shadowRoot = {
      innerHTML: "",
      addEventListener(name, handler) { this.clickHandler = handler; },
    };
    return this.shadowRoot;
  }
}
const registry = new Map();
let exportedBlob = null;
let exportedAnchor = null;
class FakeBlob { constructor(parts, options) { this.parts = parts; this.options = options; exportedBlob = this; } }
const context = {
  Blob: FakeBlob,
  URL: { createObjectURL: () => "blob:test-csv", revokeObjectURL: () => {} },
  document: {
    body: { appendChild: (node) => { exportedAnchor = node; } },
    createElement: () => ({ style: {}, click() { this.clicked = true; }, remove() { this.removed = true; } }),
  },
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
  temperature: "sensor.temperature",
  location: "device_tracker.car",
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
  "sensor.temperature": { state: "9.5", attributes: { unit_of_measurement: "°C" } },
  "device_tracker.car": { state: "Minden", attributes: {} },
  "sensor.daily": { state: "0.01", attributes: { unit_of_measurement: "kWh" } },
  "sensor.monthly": { state: "0.03", attributes: { unit_of_measurement: "kWh" } },
  "sensor.yearly": { state: "0.03", attributes: { unit_of_measurement: "kWh" } },
  "sensor.citroen_e_c3_fahrtenbuch": { state: "2", attributes: {
    fahrt_aktiv: true,
    aktuelle_fahrt: { start_time: "2026-12-20T08:30:00+01:00", start_soc: 95, start_odometer: 615 },
    fahrten: [{
      date: "2026-12-19T17:36:00+01:00",
      start_soc: 100,
      end_soc: 95,
      start_odometer: 605,
      end_odometer: 615,
      distance_km: 10,
      energy_kwh: 2.2,
      consumption_kwh_100km: 22,
      duration_minutes: 18,
      average_temperature: 8.5,
      start_temperature: 8,
      end_temperature: 9,
    }],
  } },
} };
let html = panel.shadowRoot.innerHTML;
assert.ok(html.includes("width:100%"), "vehicle card spans the overview width");
assert.ok(html.includes("@media(max-width:760px){.vehicle-card{width:100%;"), "vehicle card spans the available width on small screens");
for (const expected of ["Citroën ë-C3", "Fahrzeug aktiv", "Batterie", "Reichweite", "Kilometerstand", "Ladeleistung", "Geladene Energie", "Fahrzeugdaten", "Akkukapazität", "44", "Fahrzeugstandort", "Minden", "Fahrtenbuch", "9,5", "°C"]) {
  assert.ok(html.includes(expected), "panel contains: " + expected);
}
assert.ok(html.includes("87,5"), "numbers are formatted using German locale");
assert.ok(html.includes("1") && html.includes("W"), "charging power value and unit are displayed");
assert.ok(html.includes("0,01"), "small daily energy values are not rounded to zero");
assert.ok((html.match(/0,03/g) || []).length >= 2, "monthly and yearly energy values retain two decimals");

panel.shadowRoot.clickHandler({ target: { getAttribute: (name) => name === "data-view" ? "trips" : null } });
html = panel.shadowRoot.innerHTML;
for (const expected of ["Fahrtenhistorie", "Fahrten im Zeitraum", "Gesamtstrecke", "10 km", "2,2 kWh", "Fahrt aktiv", "615 km", "CSV exportieren (1 Fahrten)", "Verbrauchsanalyse", "Ø letzte 10 Fahrten", "Reichweite bei 100 %", "Verbrauch nach Außentemperatur", "8,5 °C"]) {
  assert.ok(html.includes(expected), "tripbook view contains: " + expected);
}
assert.ok(html.includes("Schätzwerte"), "estimated energy calculation is explained");
const csv = panel._tripbookCsv();
assert.ok(csv.startsWith(String.fromCharCode(0xFEFF)), "CSV includes UTF-8 BOM for spreadsheet compatibility");
assert.ok(csv.includes("Datum"), "CSV contains German column headers");
assert.ok(csv.includes("10"), "CSV includes trip values");
assert.ok(csv.includes("Mittlere Außentemperatur"), "CSV includes temperature analysis data");
assert.ok(csv.includes("8.5"), "CSV includes the stored average temperature");
assert.equal(panel._csvCell("=2+2"), '"\'=2+2"', "CSV neutralizes spreadsheet formulas in text fields");
panel.shadowRoot.clickHandler({ target: { getAttribute: (name) => name === "data-filter" ? "7" : null } });
assert.equal(panel._tripFilter, "7", "date filter selection is stored");
assert.ok(panel.shadowRoot.innerHTML.includes("7 Tage"), "selected date filter remains visible");
panel.shadowRoot.clickHandler({ target: { getAttribute: (name) => name === "data-filter" ? "all" : null } });
assert.equal(panel._tripFilter, "all", "all trips filter can be restored");
panel.shadowRoot.clickHandler({ target: { getAttribute: (name) => name === "data-action" ? "export-csv" : null } });
assert.equal(exportedAnchor.download, "citroen-ec3-fahrtenbuch.csv", "CSV uses a descriptive filename");
assert.equal(exportedAnchor.href, "blob:test-csv", "CSV download uses a generated browser blob URL");
assert.equal(exportedAnchor.clicked, true, "export button starts a file download");
assert.equal(exportedBlob.options.type, "text/csv;charset=utf-8", "CSV has UTF-8 content type");

panel._activeView = "overview";
panel.hass = { states: {
  "sensor.soc": { state: "unavailable", attributes: {} },
  "binary_sensor.motor": { state: "off", attributes: {} },
} };
assert.ok(panel.shadowRoot.innerHTML.includes("Nicht verfügbar"));
assert.ok(panel.shadowRoot.innerHTML.includes("Fahrzeug ausgeschaltet"));
console.log("Sidebar panel and tripbook tests passed");
