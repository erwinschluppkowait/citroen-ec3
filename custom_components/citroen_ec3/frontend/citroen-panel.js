const STYLES = ":host{display:block;color:var(--primary-text-color);font-family:Roboto,sans-serif}.page{max-width:1120px;margin:0 auto;padding:28px 22px 48px}.hero{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}h1{margin:0;font-size:32px;font-weight:650}.subtitle,.label{color:var(--secondary-text-color)}.subtitle{margin:6px 0 0;font-size:14px}.status{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--divider-color);border-radius:999px;padding:8px 13px;font-size:13px}.dot{width:9px;height:9px;border-radius:50%;background:var(--success-color)}.dot.off{background:var(--disabled-text-color)}.nav{display:flex;gap:8px;margin:0 0 22px;border-bottom:1px solid var(--divider-color);padding-bottom:12px}.nav button{border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);padding:9px 16px;font:inherit;cursor:pointer}.nav button[aria-current=page]{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.card{min-width:0;background:var(--ha-card-background,var(--card-background-color));border:1px solid var(--divider-color);border-radius:18px;padding:19px;box-shadow:var(--ha-card-box-shadow)}.label{font-size:13px}.value{margin-top:17px;font-size:clamp(24px,3vw,34px);font-weight:650;overflow-wrap:anywhere}.unit{margin-left:5px;font-size:14px;font-weight:450;color:var(--secondary-text-color)}.bar{height:7px;background:var(--divider-color);border-radius:8px;overflow:hidden;margin-top:15px}.bar span{display:block;height:100%;background:var(--success-color);border-radius:8px}.section-title{margin:30px 0 13px;font-size:18px;font-weight:600}.energy-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.energy-grid .value{font-size:25px}.notice{margin-top:22px;color:var(--secondary-text-color);font-size:12px;line-height:1.5}.missing,.empty{color:var(--secondary-text-color);font-size:14px}.trip-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:20px}.trip-list{display:grid;gap:12px}.trip-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 18px}.range-filters{display:flex;flex-wrap:wrap;gap:7px}.range-filters button{border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);padding:7px 12px;font:inherit;font-size:13px;cursor:pointer}.range-filters button[aria-pressed=true]{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}.trip-row{display:flex;justify-content:space-between;align-items:center;gap:14px}.trip-row-main{min-width:0}.trip-row-date{font-size:14px;font-weight:600}.trip-row-sub{font-size:12px;color:var(--secondary-text-color);margin-top:5px}.trip-distance{font-size:22px;font-weight:700;white-space:nowrap}.trip-details{border-top:1px solid var(--divider-color);margin-top:14px;padding-top:14px}.trip-details-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.trip-details-grid div{background:var(--secondary-background-color);border-radius:10px;padding:10px}.trip-details-grid span{font-size:12px;color:var(--secondary-text-color)}.trip-details-grid strong{display:block;font-size:15px;margin-top:5px}.trip-card details summary{list-style:none;cursor:pointer}.trip-card details summary::-webkit-details-marker{display:none}.trip-card details summary:after{content:"Details anzeigen";display:inline-block;margin-top:12px;color:var(--primary-color);font-size:12px}.trip-card details[open] summary:after{content:"Details ausblenden"}.trip-card h3{margin:0 0 12px;font-size:16px}.trip-meta{color:var(--secondary-text-color);font-size:12px;margin-bottom:12px}.trip-data{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.trip-data div{background:var(--secondary-background-color);border-radius:10px;padding:10px}.trip-data strong{display:block;font-size:17px;margin-top:5px}.trip-data span{font-size:12px;color:var(--secondary-text-color)}.active-trip{border-color:var(--success-color)}.pill{display:inline-block;border-radius:999px;background:var(--success-color);color:white;padding:4px 9px;font-size:12px;margin-bottom:12px}.empty{padding:24px;border:1px dashed var(--divider-color);border-radius:14px}.disclaimer{font-size:12px;color:var(--secondary-text-color);line-height:1.5;margin-top:18px}@media(max-width:760px){.page{padding:20px 14px 36px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.energy-grid,.trip-summary{grid-template-columns:1fr;gap:10px}.trip-data{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:15px}.hero{align-items:flex-start;flex-direction:column}}";

class CitroenEc3Panel extends HTMLElement {
  constructor() { super(); this._activeView = "overview"; this._tripRange = "56"; }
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
      '<section class="grid" aria-label="Fahrzeugdaten">' +
      '<article class="card"><div class="label">🔋 Akkuladestand</div><div class="value">' + this._display("soc","%") + '</div>' + socBar + '</article>' +
      '<article class="card"><div class="label">🛣️ Reichweite</div><div class="value">' + this._display("range","km") + '</div></article>' +
      '<article class="card"><div class="label">🧭 Kilometerstand</div><div class="value">' + this._display("odometer","km") + '</div></article>' +
      '<article class="card"><div class="label">⚡ Ladeleistung</div><div class="value">' + this._display("charging_power","W") + '</div></article></section>' +
      energy;
  }
  _tripbookView() {
    const state = this._tripbook();
    if (!state) return '<h2 class="section-title">Fahrtenbuch</h2><div class="empty">Das Fahrtenbuch ist noch nicht verfügbar. Prüfe, ob der Fahrtenbuch-Sensor der Integration geladen wurde.</div>';
    const attrs = state.attributes;
    const allTrips = Array.isArray(attrs.fahrten) ? attrs.fahrten.slice().reverse() : [];
    const now = Date.now();
    const rangeDays = this._tripRange === "7" ? 7 : this._tripRange === "30" ? 30 : this._tripRange === "56" ? 56 : null;
    const trips = rangeDays === null ? allTrips : allTrips.filter((trip) => {
      const timestamp = Date.parse(trip.date || trip.start_time || "");
      return Number.isFinite(timestamp) && timestamp >= now - rangeDays * 86400000 && timestamp <= now + 86400000;
    });
    const totalDistance = trips.reduce((sum, trip) => sum + (Number(trip.distance_km) || 0), 0);
    const totalEnergy = trips.reduce((sum, trip) => sum + (Number(trip.energy_kwh) || 0), 0);
    const average = totalDistance > 0 ? totalEnergy / totalDistance * 100 : 0;
    const active = attrs.aktuelle_fahrt;
    const activeCard = attrs.fahrt_aktiv && active ? '<article class="card active-trip"><span class="pill">Fahrt aktiv</span><h3>Aktuelle Fahrt</h3><div class="trip-data"><div><span>Startzeit</span><strong>' + this._date(active.start_time) + '</strong></div><div><span>Start-Akku</span><strong>' + this._number(active.start_soc) + ' %</strong></div><div><span>Start-Kilometer</span><strong>' + this._number(active.start_odometer) + ' km</strong></div></div></article>' : "";
    const cards = trips.map((trip) => {
      const date = this._date(trip.date || trip.start_time);
      const duration = trip.duration_minutes != null ? this._number(trip.duration_minutes,0) + " Min." : "Dauer nicht erfasst";
      const distance = this._number(trip.distance_km);
      const details = '<div class="trip-details"><div class="trip-details-grid">' +
        '<div><span>Start-Akku</span><strong>' + this._number(trip.start_soc) + ' %</strong></div>' +
        '<div><span>End-Akku</span><strong>' + this._number(trip.end_soc) + ' %</strong></div>' +
        '<div><span>Energie (geschätzt)</span><strong>' + this._number(trip.energy_kwh,2) + ' kWh</strong></div>' +
        '<div><span>Verbrauch</span><strong>' + this._number(trip.consumption_kwh_100km,1) + ' kWh/100 km</strong></div>' +
        '<div><span>Start-Kilometer</span><strong>' + this._number(trip.start_odometer) + ' km</strong></div>' +
        '<div><span>End-Kilometer</span><strong>' + this._number(trip.end_odometer) + ' km</strong></div>' +
        '<div><span>Fahrtdauer</span><strong>' + duration + '</strong></div>' +
        '<div><span>Fahrtende</span><strong>' + (trip.end_time ? this._date(trip.end_time) : "–") + '</strong></div>' +
        '</div></div>';
      return '<article class="card trip-card"><details><summary><div class="trip-row"><div class="trip-row-main"><div class="trip-row-date">' + date + '</div><div class="trip-row-sub">' + duration + ' · ' + this._number(trip.start_odometer) + ' → ' + this._number(trip.end_odometer) + ' km</div></div><div class="trip-distance">' + distance + '<span class="unit">km</span></div></div></summary>' + details + '</details></article>';
    }).join("");
    const filter = '<div class="trip-toolbar"><div class="range-filters" aria-label="Zeitraum auswählen">' +
      '<button type="button" data-range="7" aria-pressed="' + (this._tripRange === "7") + '">7 Tage</button>' +
      '<button type="button" data-range="30" aria-pressed="' + (this._tripRange === "30") + '">30 Tage</button>' +
      '<button type="button" data-range="56" aria-pressed="' + (this._tripRange === "56") + '">8 Wochen</button>' +
      '<button type="button" data-range="all" aria-pressed="' + (this._tripRange === "all") + '">Alle</button></div>' +
      '<div class="trip-meta">' + trips.length + ' von ' + allTrips.length + ' Fahrten</div></div>';
    return '<h2 class="section-title">Fahrtenbuch</h2>' +
      '<section class="trip-summary"><article class="card"><div class="label">Fahrten im Zeitraum</div><div class="value">' + trips.length + '</div></article>' +
      '<article class="card"><div class="label">Gesamtstrecke</div><div class="value">' + this._number(totalDistance) + '<span class="unit">km</span></div></article>' +
      '<article class="card"><div class="label">Ø Verbrauch (geschätzt)</div><div class="value">' + this._number(average,1) + '<span class="unit">kWh/100 km</span></div></article></section>' +
      (activeCard ? '<h2 class="section-title">Aktuelle Fahrt</h2>' + activeCard : '') +
      '<h2 class="section-title">Fahrtenhistorie</h2>' + filter +
      (cards || '<div class="empty">Für diesen Zeitraum sind keine abgeschlossenen Fahrten gespeichert.</div>') +
      '<p class="disclaimer">Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und der hinterlegten 44-kWh-Akkukapazität. Die Anzeige verändert oder löscht keine Fahrten.</p>';
  }
  _render() {
    if (!this._hass || !this._panel) return;
    if (!this.shadowRoot) {
      const root = this.attachShadow({mode:"open"});
      root.addEventListener("click", (event) => {
        const view = event.target && event.target.getAttribute && event.target.getAttribute("data-view");
        if (view === "overview" || view === "trips") { this._activeView = view; this._render(); }
      });
    }
    const content = this._activeView === "trips" ? this._tripbookView() : this._overview();
    this.shadowRoot.innerHTML = '<style>' + STYLES + '</style><main class="page">' +
      '<nav class="nav" aria-label="Citroën-Navigation"><button type="button" data-view="overview" ' + (this._activeView === "overview" ? 'aria-current="page"' : '') + '>Fahrzeug</button><button type="button" data-view="trips" ' + (this._activeView === "trips" ? 'aria-current="page"' : '') + '>Fahrtenbuch</button></nav>' +
      content + '</main>';
  }
}
if (!customElements.get("citroen-ec3-panel")) customElements.define("citroen-ec3-panel",CitroenEc3Panel);
