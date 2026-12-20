const STYLES = ":host{display:block;color:var(--primary-text-color);font-family:Roboto,sans-serif}.page{max-width:1120px;margin:0 auto;padding:28px 22px 48px}.hero{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}h1{margin:0;font-size:32px;font-weight:650}.subtitle,.label{color:var(--secondary-text-color)}.subtitle{margin:6px 0 0;font-size:14px}.status{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--divider-color);border-radius:999px;padding:8px 13px;font-size:13px}.dot{width:9px;height:9px;border-radius:50%;background:var(--success-color)}.dot.off{background:var(--disabled-text-color)}.nav{display:flex;gap:8px;margin:0 0 22px;border-bottom:1px solid var(--divider-color);padding-bottom:12px}.nav button{border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);padding:9px 16px;font:inherit;cursor:pointer}.nav button[aria-current=page]{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.card{min-width:0;background:var(--ha-card-background,var(--card-background-color));border:1px solid var(--divider-color);border-radius:18px;padding:19px;box-shadow:var(--ha-card-box-shadow)}.label{font-size:13px}.value{margin-top:17px;font-size:clamp(24px,3vw,34px);font-weight:650;overflow-wrap:anywhere}.unit{margin-left:5px;font-size:14px;font-weight:450;color:var(--secondary-text-color)}.bar{height:7px;background:var(--divider-color);border-radius:8px;overflow:hidden;margin-top:15px}.bar span{display:block;height:100%;background:var(--success-color);border-radius:8px}.section-title{margin:30px 0 13px;font-size:18px;font-weight:600}.energy-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.energy-grid .value{font-size:25px}.notice{margin-top:22px;color:var(--secondary-text-color);font-size:12px;line-height:1.5}.missing,.empty{color:var(--secondary-text-color);font-size:14px}.trip-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:20px}.trip-list{display:grid;gap:12px}.trip-card h3{margin:0 0 12px;font-size:16px}.trip-meta{color:var(--secondary-text-color);font-size:12px;margin-bottom:12px}.trip-data{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.trip-data div{background:var(--secondary-background-color);border-radius:10px;padding:10px}.trip-data strong{display:block;font-size:17px;margin-top:5px}.trip-data span{font-size:12px;color:var(--secondary-text-color)}.active-trip{border-color:var(--success-color)}.pill{display:inline-block;border-radius:999px;background:var(--success-color);color:white;padding:4px 9px;font-size:12px;margin-bottom:12px}.empty{padding:24px;border:1px dashed var(--divider-color);border-radius:14px}.disclaimer{font-size:12px;color:var(--secondary-text-color);line-height:1.5;margin-top:18px}.vehicle-card{position:relative;overflow:hidden;min-height:250px;margin:0 0 16px;padding:18px 20px;background:linear-gradient(115deg,#174b60 0%,#263b68 48%,#60304e 100%);border:1px solid rgba(255,255,255,.16);border-radius:20px;box-shadow:var(--ha-card-box-shadow)}.vehicle-top{display:flex;justify-content:space-between;align-items:center;gap:12px;position:relative;z-index:1}.vehicle-chip{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;background:rgba(8,15,28,.62);color:#fff;font-size:13px;font-weight:650}.vehicle-chip.temp{border:1px solid rgba(255,190,70,.5);background:rgba(30,25,30,.65)}.vehicle-art{display:flex;align-items:center;justify-content:center;height:170px;margin:-2px auto -4px;max-width:660px}.vehicle-art svg{width:min(100%,560px);height:100%;overflow:visible;filter:drop-shadow(0 13px 10px rgba(0,0,0,.32))}.battery-track{height:13px;border-radius:999px;background:rgba(0,0,0,.38);overflow:hidden;display:flex;align-items:center;position:relative}.battery-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#168ee0,#36a9f2);min-width:2px}.battery-caption{display:flex;justify-content:space-between;gap:10px;color:#fff;font-size:13px;font-weight:650;margin-bottom:7px}.vehicle-battery{position:relative;z-index:1;padding:8px 11px;border-radius:12px;background:rgba(9,17,28,.58)}@media(max-width:760px){.page{padding:20px 14px 36px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.energy-grid,.trip-summary{grid-template-columns:1fr;gap:10px}.trip-data{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:15px}.hero{align-items:flex-start;flex-direction:column}}";

class CitroenEc3Panel extends HTMLElement {
  constructor() { super(); this._activeView = "overview"; }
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
      '<div class="vehicle-art"><svg viewBox="0 0 640 230" role="img" aria-label="Illustration eines kompakten Elektroautos" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="carBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0f5f5"/><stop offset=".48" stop-color="#b9cbd0"/><stop offset="1" stop-color="#718d98"/></linearGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#526a79"/><stop offset="1" stop-color="#172b3b"/></linearGradient></defs>' +
      '<ellipse cx="322" cy="197" rx="226" ry="17" fill="#06101a" opacity=".55"/>' +
      '<path d="M92 159 L111 116 Q119 99 143 91 L213 72 Q242 36 290 30 L390 33 Q430 37 459 76 L511 94 Q535 103 543 126 L552 160 Q555 177 537 181 L502 184 Q495 147 457 147 Q418 147 408 185 L237 185 Q229 147 190 147 Q151 147 142 184 L111 179 Q91 175 92 159Z" fill="url(#carBody)" stroke="#dce8e9" stroke-width="3"/>' +
      '<path d="M225 77 Q251 43 294 40 L382 43 Q418 46 444 83 L334 84Z" fill="url(#glass)" stroke="#d9e3e5" stroke-width="4"/><path d="M339 86 L450 85 L480 105 L341 105Z" fill="#344b5c" opacity=".9"/>' +
      '<path d="M112 120 L166 109 L179 124 L112 136Z" fill="#eaf7ff"/><path d="M494 119 L533 130 L538 145 L492 140Z" fill="#f3f5ef"/>' +
      '<path d="M263 109 L263 166 M345 108 L345 167" stroke="#718894" stroke-width="3" opacity=".65"/><path d="M370 122 L401 122" stroke="#526a76" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="190" cy="178" r="37" fill="#101820"/><circle cx="190" cy="178" r="23" fill="#9eafb5"/><circle cx="190" cy="178" r="10" fill="#34434d"/><circle cx="457" cy="178" r="37" fill="#101820"/><circle cx="457" cy="178" r="23" fill="#9eafb5"/><circle cx="457" cy="178" r="10" fill="#34434d"/>' +
      '<path d="M95 153 Q111 159 131 157 M507 155 L546 157" stroke="#263b46" stroke-width="5" stroke-linecap="round"/><path d="M281 32 L389 35" stroke="#fff" stroke-width="3" opacity=".5"/>' +
      '</svg></div>' +
      '<div class="vehicle-battery"><div class="battery-caption"><span>Batterie</span><strong>' + this._display("soc","%",1) + '</strong></div><div class="battery-track" role="progressbar" aria-label="Akkuladestand" aria-valuenow="' + soc + '" aria-valuemin="0" aria-valuemax="100"><span class="battery-fill" style="width:' + soc + '%"></span></div></div></section>';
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
      '<section class="grid" aria-label="Weitere Fahrzeugdaten">' +
      '<article class="card"><div class="label">🧭 Kilometerstand</div><div class="value">' + this._display("odometer","km",0) + '</div></article>' +
      '<article class="card"><div class="label">⚡ Ladeleistung</div><div class="value">' + this._display("charging_power","W",0) + '</div></article></section>' +
      energy;
  }
  _tripbookView() {
    const state = this._tripbook();
    if (!state) return '<h2 class="section-title">Fahrtenbuch</h2><div class="empty">Das Fahrtenbuch ist noch nicht verfügbar. Prüfe, ob der Fahrtenbuch-Sensor der Integration geladen wurde.</div>';
    const attrs = state.attributes;
    const trips = Array.isArray(attrs.fahrten) ? attrs.fahrten.slice().reverse() : [];
    const totalDistance = trips.reduce((sum, trip) => sum + (Number(trip.distance_km) || 0), 0);
    const totalEnergy = trips.reduce((sum, trip) => sum + (Number(trip.energy_kwh) || 0), 0);
    const average = totalDistance > 0 ? totalEnergy / totalDistance * 100 : 0;
    const active = attrs.aktuelle_fahrt;
    const activeCard = attrs.fahrt_aktiv && active ? '<article class="card active-trip"><span class="pill">Fahrt aktiv</span><h3>Aktuelle Fahrt</h3><div class="trip-data"><div><span>Startzeit</span><strong>' + this._date(active.start_time) + '</strong></div><div><span>Start-Akku</span><strong>' + this._number(active.start_soc) + ' %</strong></div><div><span>Start-Kilometer</span><strong>' + this._number(active.start_odometer) + ' km</strong></div></div></article>' : "";
    const cards = trips.map((trip) => '<article class="card trip-card"><h3>' + this._date(trip.date) + '</h3><div class="trip-data">' +
      '<div><span>Strecke</span><strong>' + this._number(trip.distance_km) + ' km</strong></div>' +
      '<div><span>Energie (geschätzt)</span><strong>' + this._number(trip.energy_kwh,2) + ' kWh</strong></div>' +
      '<div><span>Verbrauch</span><strong>' + this._number(trip.consumption_kwh_100km,1) + ' kWh/100 km</strong></div>' +
      '<div><span>Akku</span><strong>' + this._number(trip.start_soc) + ' → ' + this._number(trip.end_soc) + ' %</strong></div>' +
      '</div><div class="trip-meta">Start ' + this._number(trip.start_odometer) + ' km · Ende ' + this._number(trip.end_odometer) + ' km' +
      (trip.duration_minutes != null ? ' · ' + this._number(trip.duration_minutes,0) + ' Min.' : '') + '</div></article>').join("");
    return '<h2 class="section-title">Fahrtenbuch</h2>' +
      '<section class="trip-summary"><article class="card"><div class="label">Erfasste Fahrten</div><div class="value">' + trips.length + '</div></article>' +
      '<article class="card"><div class="label">Gesamtstrecke</div><div class="value">' + this._number(totalDistance) + '<span class="unit">km</span></div></article>' +
      '<article class="card"><div class="label">Ø Verbrauch (geschätzt)</div><div class="value">' + this._number(average,1) + '<span class="unit">kWh/100 km</span></div></article></section>' +
      (activeCard ? '<h2 class="section-title">Aktuelle Fahrt</h2>' + activeCard : '') +
      '<h2 class="section-title">Fahrtenhistorie</h2>' +
      (cards || '<div class="empty">Noch keine abgeschlossenen Fahrten gespeichert.</div>') +
      '<p class="disclaimer">Die Fahrten bleiben in der bestehenden Home-Assistant-Speicherung erhalten. Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und der hinterlegten 44-kWh-Akkukapazität. Die Anzeige verändert oder löscht keine Fahrten.</p>';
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
