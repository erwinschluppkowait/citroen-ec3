const STYLES = ":host{display:block;color:var(--primary-text-color);font-family:Roboto,sans-serif}.page{max-width:1120px;margin:0 auto;padding:28px 22px 48px}.hero{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}h1{margin:0;font-size:32px;font-weight:650}.subtitle,.label{color:var(--secondary-text-color)}.subtitle{margin:6px 0 0;font-size:14px}.status{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--divider-color);border-radius:999px;padding:8px 13px;font-size:13px}.dot{width:9px;height:9px;border-radius:50%;background:var(--success-color)}.dot.off{background:var(--disabled-text-color)}.nav{display:flex;gap:8px;margin:0 0 22px;border-bottom:1px solid var(--divider-color);padding-bottom:12px}.export-button{margin:0 0 16px;border:1px solid var(--divider-color);border-radius:999px;background:var(--primary-color);color:var(--text-primary-color,#fff);padding:10px 16px;font:inherit;font-weight:600;cursor:pointer}.export-button:disabled{opacity:.5;cursor:not-allowed}.nav button{border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);padding:9px 16px;font:inherit;cursor:pointer}.nav button[aria-current=page]{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.card{min-width:0;background:var(--ha-card-background,var(--card-background-color));border:1px solid var(--divider-color);border-radius:18px;padding:19px;box-shadow:var(--ha-card-box-shadow)}.label{font-size:13px}.value{margin-top:17px;font-size:clamp(24px,3vw,34px);font-weight:650;overflow-wrap:anywhere}.unit{margin-left:5px;font-size:14px;font-weight:450;color:var(--secondary-text-color)}.bar{height:7px;background:var(--divider-color);border-radius:8px;overflow:hidden;margin-top:15px}.bar span{display:block;height:100%;background:var(--success-color);border-radius:8px}.section-title{margin:30px 0 13px;font-size:18px;font-weight:600}.energy-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.energy-grid .value{font-size:25px}.notice{margin-top:22px;color:var(--secondary-text-color);font-size:12px;line-height:1.5}.missing,.empty{color:var(--secondary-text-color);font-size:14px}.trip-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:20px}.trip-list{display:grid;gap:12px}.trip-card h3{margin:0 0 12px;font-size:16px}.trip-meta{color:var(--secondary-text-color);font-size:12px;margin-bottom:12px}.trip-data{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.trip-data div{background:var(--secondary-background-color);border-radius:10px;padding:10px}.trip-data strong{display:block;font-size:17px;margin-top:5px}.trip-data span{font-size:12px;color:var(--secondary-text-color)}.active-trip{border-color:var(--success-color)}.pill{display:inline-block;border-radius:999px;background:var(--success-color);color:white;padding:4px 9px;font-size:12px;margin-bottom:12px}.empty{padding:24px;border:1px dashed var(--divider-color);border-radius:14px}.disclaimer{font-size:12px;color:var(--secondary-text-color);line-height:1.5;margin-top:18px}.vehicle-card{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;width:100%;min-height:290px;margin:0 0 16px;padding:20px 24px;background:radial-gradient(ellipse at 50% 62%,rgba(72,135,174,.34),transparent 42%),linear-gradient(115deg,#123f55 0%,#203b68 48%,#542b50 100%);border:1px solid rgba(155,205,232,.28);border-radius:22px;box-shadow:var(--ha-card-box-shadow)}.vehicle-top{display:flex;justify-content:space-between;align-items:center;gap:12px;position:relative;z-index:1}.vehicle-chip{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;background:rgba(8,15,28,.62);color:#fff;font-size:13px;font-weight:650}.vehicle-chip.temp{border:1px solid rgba(255,190,70,.5);background:rgba(30,25,30,.65)}.vehicle-art{display:flex;align-items:center;justify-content:center;height:205px;margin:0 auto 2px;max-width:820px;min-width:0}.vehicle-art img{width:min(100%,760px);height:100%;object-fit:contain;object-position:center;filter:drop-shadow(0 16px 13px rgba(0,0,0,.38));border-radius:14px}.vehicle-art svg{width:min(100%,560px);height:100%;overflow:visible;filter:drop-shadow(0 13px 10px rgba(0,0,0,.32))}.battery-track{height:15px;border-radius:999px;background:rgba(0,0,0,.42);overflow:hidden;display:flex;align-items:center;position:relative}.battery-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#168ee0,#36a9f2);min-width:2px}.battery-caption{display:flex;justify-content:space-between;gap:10px;color:#fff;font-size:13px;font-weight:650;margin-bottom:7px}.vehicle-battery{position:relative;z-index:1;padding:10px 13px;border-radius:14px;background:rgba(7,15,27,.62);backdrop-filter:blur(5px)}@media(max-width:760px){.vehicle-card{width:100%;min-height:245px;padding:15px 14px}.vehicle-art{height:165px}.page{padding:20px 14px 36px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.energy-grid,.trip-summary{grid-template-columns:1fr;gap:10px}.trip-data{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:15px}.hero{align-items:flex-start;flex-direction:column}}";

class CitroenEc3Panel extends HTMLElement {
  constructor() { super(); this._activeView = "overview"; this._tripFilter = "all"; }
  set hass(value) { this._hass = value; this._render(); }
  set panel(value) { this._panel = value; this._render(); }
  _entity(key) {
    const id = this._panel && this._panel.config && this._panel.config.entities && this._panel.config.entities[key];
    return id && this._hass && this._hass.states ? this._hass.states[id] : undefined;
  }
  _tripbook() {
    const states = this._hass && this._hass.states ? Object.values(this._hass.states) : [];
    return states.find((state) => state && state.attributes &&
      Array.isArray(state.attributes.fahrten) &&
      Object.prototype.hasOwnProperty.call(state.attributes, "fahrt_aktiv"));
  }
  _escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  _number(value, digits = 1) {
    const number = Number(value);
    return Number.isFinite(number) ? new Intl.NumberFormat("de-DE", {maximumFractionDigits:digits}).format(number) : "–";
  }
  _date(value) {
    if (!value) return "Datum unbekannt";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? this._escape(value) :
      new Intl.DateTimeFormat("de-DE", {dateStyle:"medium",timeStyle:"short"}).format(date);
  }
  _display(key, unit, maximumFractionDigits = 1) {
    const state = this._entity(key);
    if (!state || ["unknown","unavailable","none"].includes(state.state)) return '<span class="missing">Nicht verfügbar</span>';
    const value = Number(String(state.state).replace(",", "."));
    const formatted = Number.isFinite(value)
      ? new Intl.NumberFormat("de-DE", { maximumFractionDigits }).format(value)
      : this._escape(state.state);
    const suffix = unit || state.attributes.unit_of_measurement || "";
    return formatted + (suffix ? '<span class="unit">' + this._escape(suffix) + '</span>' : "");
  }
  _overview() {
    const motor = this._entity("motor");
    const isOn = motor && motor.state === "on";
    const motorLabel = !motor || ["unknown","unavailable"].includes(motor.state) ? "Status nicht verfügbar" : (isOn ? "Fahrzeug aktiv" : "Fahrzeug ausgeschaltet");
    const socState = this._entity("soc");
    const soc = socState && Number.isFinite(Number(socState.state)) ? Math.min(100,Math.max(0,Number(socState.state))) : 0;
    const socBar = socState && !["unknown","unavailable"].includes(socState.state) ? '<div class="bar" role="progressbar" aria-label="Akkuladestand" aria-valuenow="' + soc + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + soc + '%"></span></div>' : "";
    const vehicleCard = '<section class="vehicle-card" aria-label="Fahrzeug auf einen Blick">' +
      '<div class="vehicle-top"><span class="vehicle-chip" aria-label="Reichweite">🛣️ ' + this._display("range","km",0) + '</span><span class="vehicle-chip temp">🌡️ ' + this._display("temperature","°C",1) + '</span></div>' +
      '<div class="vehicle-art"><img src="/citroen_ec3/citroen-ec3-vehicle.webp?v=0.4.1-beta.4" alt="Citroën ë-C3" loading="eager"></div>' +
      '<div class="vehicle-battery"><div class="battery-caption"><span>Batterie</span><strong>' + this._display("soc","%",1) + '</strong></div><div class="battery-track" role="progressbar" aria-label="Akkuladestand" aria-valuenow="' + soc + '" aria-valuemin="0" aria-valuemax="100"><span class="battery-fill" style="width:' + soc + '%"></span></div></div></section>';
    const location = this._entity("location");
    const locationValue = location && !["unknown","unavailable",""].includes(location.state) ? this._escape(location.state) : '<span class="missing">Nicht verfügbar</span>';
    const entities = this._panel.config.entities || {};
    const hasEnergy = ["charged_daily","charged_monthly","charged_yearly"].some(function(k){return Boolean(entities[k]);});
    let energy = "";
    if (hasEnergy) {
      energy = '<h2 class="section-title">Geladene Energie</h2><section class="energy-grid" aria-label="Geladene Energie">' +
        '<article class="card"><div class="label">Heute</div><div class="value">' + this._display("charged_daily","kWh",2) + '</div></article>' +
        '<article class="card"><div class="label">Dieser Monat</div><div class="value">' + this._display("charged_monthly","kWh",2) + '</div></article>' +
        '<article class="card"><div class="label">Dieses Jahr</div><div class="value">' + this._display("charged_yearly","kWh",2) + '</div></article></section>';
    }
    return '<header class="hero"><div><h1>Citroën ë-C3</h1><p class="subtitle">Fahrzeugübersicht</p></div><div class="status"><span class="dot ' + (isOn ? "" : "off") + '"></span>' + motorLabel + '</div></header>' +
      vehicleCard +
      '<h2 class="section-title">Fahrzeugdaten</h2><section class="grid" aria-label="Weitere Fahrzeugdaten">' +
      '<article class="card"><div class="label">🧭 Kilometerstand</div><div class="value">' + this._display("odometer","km",0) + '</div></article>' +
      '<article class="card"><div class="label">⚡ Ladeleistung</div><div class="value">' + this._display("charging_power","W",0) + '</div></article>' +
      '<article class="card"><div class="label">🔋 Akkukapazität</div><div class="value">44<span class="unit">kWh</span></div></article>' +
      '<article class="card"><div class="label">📍 Fahrzeugstandort</div><div class="value">' + locationValue + '</div></article></section>' +
      energy;
  }
  _csvCell(value) {
    let text = value == null ? "" : String(value);
    // Prevent spreadsheet formula execution for imported or externally edited values.
    if (typeof value === "string" && ["=", "+", "@", "\t", "\r"].includes(text[0])) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }
  _tripbookCsv() {
    const state = this._tripbook();
    const trips = state && Array.isArray(state.attributes.fahrten) ? state.attributes.fahrten : [];
    const columns = [
      ["Datum", "date"], ["Fahrtende", "end_time"], ["Dauer (Minuten)", "duration_minutes"],
      ["Start Kilometerstand (km)", "start_odometer"], ["Ende Kilometerstand (km)", "end_odometer"],
      ["Strecke (km)", "distance_km"], ["Start SOC (%)", "start_soc"], ["Ende SOC (%)", "end_soc"],
      ["Energie geschaetzt (kWh)", "energy_kwh"], ["Verbrauch geschaetzt (kWh/100 km)", "consumption_kwh_100km"],
      ["Außentemperatur Start (°C)", "start_temperature"], ["Außentemperatur Ende (°C)", "end_temperature"], ["Mittlere Außentemperatur (°C)", "average_temperature"], ["Berechnungsmethode", "energy_method"]
    ];
    const rows = [columns.map(([label]) => this._csvCell(label)).join(";")];
    trips.forEach((trip) => rows.push(columns.map(([, key]) => this._csvCell(trip[key])).join(";")));
    return String.fromCharCode(0xFEFF) + rows.join(String.fromCharCode(13, 10));
  }
  _downloadCsv() {
    const csv = this._tripbookCsv();
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "citroen-ec3-fahrtenbuch.csv";
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }
  _tripbookView() {
    const state = this._tripbook();
    if (!state) return '<h2 class="section-title">Fahrtenbuch</h2><div class="empty">Fahrtenbuch nicht verfügbar.</div>';
    const attrs = state.attributes;
    const allTrips = Array.isArray(attrs.fahrten) ? attrs.fahrten.slice() : [];
    const days = this._tripFilter === "7" ? 7 : this._tripFilter === "30" ? 30 : this._tripFilter === "56" ? 56 : null;
    const trips = allTrips.filter((trip) => {
      if (!days) return true;
      const timestamp = new Date(trip.date).getTime();
      return Number.isFinite(timestamp) && timestamp >= Date.now() - days * 86400000;
    }).reverse();
    const sum = (items, key) => items.reduce((total, trip) => total + (Number(trip[key]) || 0), 0);
    const distance = sum(trips, "distance_km");
    const energy = sum(trips, "energy_kwh");
    const average = distance > 0 ? energy / distance * 100 : 0;
    const lastTen = allTrips.slice(-10);
    const lastDistance = sum(lastTen, "distance_km");
    const lastEnergy = sum(lastTen, "energy_kwh");
    const lastAverage = lastDistance > 0 ? lastEnergy / lastDistance * 100 : 0;
    const periodEnergy = (period) => sum(allTrips.filter((trip) => {
      const d = new Date(trip.date), now = new Date();
      if (Number.isNaN(d.getTime())) return false;
      if (period === "day") return d.toDateString() === now.toDateString();
      if (period === "month") return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      return d.getFullYear() === now.getFullYear();
    }), "energy_kwh");
    const bands = [{label:"unter 0 °C",min:-Infinity,max:0},{label:"0–10 °C",min:0,max:10},{label:"10–20 °C",min:10,max:20},{label:"ab 20 °C",min:20,max:Infinity}];
    const tempRows = bands.map((band) => {
      const rows = allTrips.filter((trip) => trip.average_temperature != null && Number.isFinite(Number(trip.average_temperature)) && Number(trip.average_temperature) >= band.min && Number(trip.average_temperature) < band.max && Number(trip.distance_km) > 0);
      const km = sum(rows, "distance_km"), kwh = sum(rows, "energy_kwh");
      return rows.length ? '<div><span>' + band.label + ' (' + rows.length + ' Fahrten)</span><strong>' + this._number(kwh / km * 100,1) + ' kWh/100 km</strong></div>' : "";
    }).join("");
    const active = attrs.aktuelle_fahrt;
    const activeCard = attrs.fahrt_aktiv && active ? '<article class="card active-trip"><span class="pill">Fahrt aktiv</span><h3>Aktuelle Fahrt</h3><div class="trip-data"><div><span>Startzeit</span><strong>' + this._date(active.start_time) + '</strong></div><div><span>Start-Akku</span><strong>' + this._number(active.start_soc) + ' %</strong></div><div><span>Start-Kilometer</span><strong>' + this._number(active.start_odometer) + ' km</strong></div></div></article>' : "";
    const cards = trips.map((trip) => '<details class="card trip-card"><summary><strong>' + this._date(trip.date) + '</strong> · ' + this._number(trip.distance_km) + ' km · ' + this._number(trip.consumption_kwh_100km,1) + ' kWh/100 km</summary><div class="trip-data"><div><span>Strecke</span><strong>' + this._number(trip.distance_km) + ' km</strong></div><div><span>Energie (geschätzt)</span><strong>' + this._number(trip.energy_kwh,2) + ' kWh</strong></div><div><span>Akku</span><strong>' + this._number(trip.start_soc) + ' → ' + this._number(trip.end_soc) + ' %</strong></div><div><span>Fahrtdauer</span><strong>' + this._number(trip.duration_minutes,0) + ' Min.</strong></div><div><span>Kilometerstände</span><strong>' + this._number(trip.start_odometer) + ' / ' + this._number(trip.end_odometer) + ' km</strong></div><div><span>Außentemperatur</span><strong>' + (trip.average_temperature == null ? "–" : this._number(trip.average_temperature,1) + " °C") + '</strong></div></div></details>').join("");
    const filters = ["7","30","56","all"].map((value) => '<button type="button" data-filter="' + value + '" ' + (this._tripFilter === value ? 'aria-current="page"' : '') + '>' + ({"7":"7 Tage","30":"30 Tage","56":"8 Wochen","all":"Alle"})[value] + '</button>').join("");
    const range = average > 0 ? 44 / (average / 100) : 0;
    return '<h2 class="section-title">Fahrtenbuch</h2><button type="button" class="export-button" data-action="export-csv"' + (allTrips.length ? '' : ' disabled') + '>CSV exportieren (' + allTrips.length + ' Fahrten)</button>' +
      '<section class="trip-summary"><article class="card"><div class="label">Fahrten im Zeitraum</div><div class="value">' + trips.length + '</div></article><article class="card"><div class="label">Gesamtstrecke</div><div class="value">' + this._number(distance) + '<span class="unit">km</span></div></article><article class="card"><div class="label">Ø Verbrauch im Zeitraum</div><div class="value">' + this._number(average,1) + '<span class="unit">kWh/100 km</span></div></article></section>' +
      '<h2 class="section-title">Verbrauchsanalyse</h2><section class="energy-grid"><article class="card"><div class="label">Energie heute</div><div class="value">' + this._number(periodEnergy("day"),2) + '<span class="unit">kWh</span></div></article><article class="card"><div class="label">Energie diesen Monat</div><div class="value">' + this._number(periodEnergy("month"),2) + '<span class="unit">kWh</span></div></article><article class="card"><div class="label">Energie dieses Jahr</div><div class="value">' + this._number(periodEnergy("year"),2) + '<span class="unit">kWh</span></div></article></section>' +
      '<section class="energy-grid" style="margin-top:12px"><article class="card"><div class="label">Ø letzte 10 Fahrten</div><div class="value">' + this._number(lastAverage,1) + '<span class="unit">kWh/100 km</span></div></article><article class="card"><div class="label">Reichweite bei 100 % (rechnerisch)</div><div class="value">' + this._number(range,0) + '<span class="unit">km</span></div></article><article class="card"><div class="label">Energie im Zeitraum</div><div class="value">' + this._number(energy,2) + '<span class="unit">kWh</span></div></article></section>' +
      '<h2 class="section-title">Verbrauch nach Außentemperatur</h2><section class="card trip-list">' + (tempRows || '<div class="empty">Temperaturdaten werden mit neuen Fahrten erfasst, sofern ein Temperatursensor zugeordnet ist.</div>') + '</section>' +
      (activeCard ? '<h2 class="section-title">Aktuelle Fahrt</h2>' + activeCard : '') +
      '<h2 class="section-title">Fahrtenhistorie</h2><div class="nav" aria-label="Fahrtenzeitraum">' + filters + '</div>' +
      (cards || '<div class="empty">Keine Fahrten im ausgewählten Zeitraum gespeichert.</div>') +
      '<p class="disclaimer">Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und 44-kWh-Akkukapazität. Die Reichweite ist eine rechnerische Hochrechnung, keine Echtzeitprognose. Der CSV-Export enthält unabhängig vom Filter weiterhin alle Fahrten.</p>';
  }

  _rawNumber(key) {
    const state = this._entity(key);
    if (!state || ["unknown","unavailable","none"].includes(state.state)) return null;
    let value = Number(String(state.state).replace(",", "."));
    if (!Number.isFinite(value)) return null;
    if (state.attributes.unit_of_measurement === "kW") value *= 1000;
    return value;
  }
  _energyView() {
    const wall = Math.max(0, this._rawNumber("wallbox_power") || 0);
    const grid = this._rawNumber("grid_power") || 0;
    const pv = wall > 0 ? Math.min(wall, Math.max(0, wall + grid)) : 0;
    const net = Math.max(0, wall - pv);
    const pvMonth = this._rawNumber("pv_energy_month") || 0;
    const gridMonth = this._rawNumber("grid_energy_month") || 0;
    const pvYear = this._rawNumber("pv_energy_year") || 0;
    const gridYear = this._rawNumber("grid_energy_year") || 0;
    const card = (label, value) => '<article class="card"><div class="label">' + label + '</div><div class="value">' + value + '</div></article>';
    const metric = (label, value, unit, digits = 1) => card(label, this._number(value,digits) + '<span class="unit">' + unit + '</span>');
    return '<header class="hero"><div><h1>Laden & PV-Bilanz</h1><p class="subtitle">Live-Aufteilung und rechnerische Energiekosten</p></div></header>' +
      '<h2 class="section-title">Aktuelle Leistungswerte</h2><section class="grid">' +
      card('PV-Erzeugung', this._display('pv_power','W',0)) +
      card('Hausverbrauch', this._display('house_power','W',0)) +
      card('Wallbox ë-C3', this._display('wallbox_power','W',0)) +
      card('Netzeinspeisung (+) / Netzbezug (−)', this._display('grid_power','W',0)) +
      '</section><h2 class="section-title">Aufteilung der Fahrzeugladung</h2><section class="energy-grid">' +
      metric('Geschätzter PV-Anteil', pv, 'W', 0) +
      metric('Geschätzter Netzanteil', net, 'W', 0) +
      metric('PV-Anteil', wall > 0 ? pv / wall * 100 : 0, '%', 1) +
      metric('Netzanteil', wall > 0 ? net / wall * 100 : 0, '%', 1) +
      '</section><h2 class="section-title">Ladekosten und PV-Ersparnis</h2><section class="energy-grid">' +
      metric('PV-Ladung diesen Monat', pvMonth, 'kWh', 2) +
      metric('Netz-Ladung diesen Monat', gridMonth, 'kWh', 2) +
      metric('Geschätzte Kosten diesen Monat', pvMonth * 0.1274 + gridMonth * 0.2824, '€', 2) +
      metric('PV-Ersparnis diesen Monat', pvMonth * (0.2824 - 0.1274), '€', 2) +
      metric('PV-Ladung dieses Jahr', pvYear, 'kWh', 2) +
      metric('Netz-Ladung dieses Jahr', gridYear, 'kWh', 2) +
      metric('Geschätzte Kosten dieses Jahr', pvYear * 0.1274 + gridYear * 0.2824, '€', 2) +
      metric('PV-Ersparnis dieses Jahr', pvYear * (0.2824 - 0.1274), '€', 2) +
      '</section><h2 class="section-title">Gesamt geladene Energie</h2><section class="energy-grid">' +
      card('Heute geladen', this._display('charged_daily','kWh',2)) +
      card('Diesen Monat geladen', this._display('charged_monthly','kWh',2)) +
      card('Dieses Jahr geladen', this._display('charged_yearly','kWh',2)) +
      '</section><p class="disclaimer">PV-/Netz-Aufteilung gemäß Dashboard-Annahme: Einspeisung positiv, Netzbezug negativ. Die Kosten sind Vergleichswerte mit 0,1274 €/kWh PV-Bewertung und 0,2824 €/kWh Netzstrom, keine Abrechnung.</p>';
  }
  _economyView() {
    const state = this._tripbook();
    const trips = state && Array.isArray(state.attributes.fahrten) ? state.attributes.fahrten : [];
    const km = trips.reduce((sum, trip) => sum + (Number(trip.distance_km) || 0), 0);
    const kwh = trips.reduce((sum, trip) => sum + (Number(trip.energy_kwh) || 0), 0);
    const cost = kwh * 0.2824;
    const petrol = km * 6 / 100 * 1.80;
    const card = (label, value, unit) => '<article class="card"><div class="label">' + label + '</div><div class="value">' + this._number(value,2) + '<span class="unit">' + unit + '</span></div></article>';
    return '<header class="hero"><div><h1>Wirtschaftlichkeit</h1><p class="subtitle">Kostenvergleich auf Basis des gespeicherten Fahrtenbuchs</p></div></header>' +
      '<section class="grid">' + card('Erfasste Fahrten',trips.length,'') + card('Gesamtkilometer',km,'km') + card('Fahrenergie laut SOC',kwh,'kWh') + card('Rechnerische Stromkosten',cost,'€') +
      card('Stromkosten je 100 km',km > 0 ? cost / km * 100 : 0,'€') + card('Beispiel Benzinkosten',petrol,'€') + card('Rechnerischer Unterschied',petrol - cost,'€') + '</section>' +
      '<p class="disclaimer">Stromkosten werden mit 0,2824 €/kWh aus der geschätzten Fahrenergie berechnet. Der Benzinvergleich ist eine Beispielrechnung mit 6,0 l/100 km und 1,80 €/l. Ladeverluste und PV-Anteil sind nicht herausgerechnet.</p>';
  }
  _render() {
    if (!this._hass || !this._panel) return;
    if (!this.shadowRoot) {
      const root = this.attachShadow({mode:"open"});
      root.addEventListener("click", (event) => {
        const target = event.target;
        const view = target && target.getAttribute && target.getAttribute("data-view");
        const action = target && target.getAttribute && target.getAttribute("data-action");
        const filter = target && target.getAttribute && target.getAttribute("data-filter");
        if (action === "export-csv") { this._downloadCsv(); return; }
        if (filter === "7" || filter === "30" || filter === "56" || filter === "all") { this._tripFilter = filter; this._render(); return; }
        if (view === "overview" || view === "trips" || view === "energy" || view === "economy") { this._activeView = view; this._render(); }
      });
    }
    const content = this._activeView === "trips" ? this._tripbookView() : this._activeView === "energy" ? this._energyView() : this._activeView === "economy" ? this._economyView() : this._overview();
    this.shadowRoot.innerHTML = '<style>' + STYLES + '</style><main class="page">' +
      '<nav class="nav" aria-label="Citroën-Navigation"><button type="button" data-view="overview" ' + (this._activeView === "overview" ? 'aria-current="page"' : '') + '>Fahrzeug</button><button type="button" data-view="energy" ' + (this._activeView === "energy" ? 'aria-current="page"' : '') + '>Laden & PV</button><button type="button" data-view="economy" ' + (this._activeView === "economy" ? 'aria-current="page"' : '') + '>Kosten</button><button type="button" data-view="trips" ' + (this._activeView === "trips" ? 'aria-current="page"' : '') + '>Fahrtenbuch</button></nav>' +
      content + '</main>';
  }
}
if (!customElements.get("citroen-ec3-panel")) customElements.define("citroen-ec3-panel",CitroenEc3Panel);
