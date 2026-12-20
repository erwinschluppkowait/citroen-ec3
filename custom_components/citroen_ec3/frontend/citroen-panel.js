const STYLES = ":host{display:block;color:var(--primary-text-color);font-family:Roboto,sans-serif}.page{max-width:1120px;margin:0 auto;padding:28px 22px 48px}.hero{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}h1{margin:0;font-size:32px;font-weight:650}.subtitle,.label{color:var(--secondary-text-color)}.subtitle{margin:6px 0 0;font-size:14px}.status{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--divider-color);border-radius:999px;padding:8px 13px;font-size:13px}.dot{width:9px;height:9px;border-radius:50%;background:var(--success-color)}.dot.off{background:var(--disabled-text-color)}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.card{min-width:0;background:var(--ha-card-background,var(--card-background-color));border:1px solid var(--divider-color);border-radius:18px;padding:19px;box-shadow:var(--ha-card-box-shadow)}.label{font-size:13px}.value{margin-top:17px;font-size:clamp(24px,3vw,34px);font-weight:650;overflow-wrap:anywhere}.unit{margin-left:5px;font-size:14px;font-weight:450;color:var(--secondary-text-color)}.bar{height:7px;background:var(--divider-color);border-radius:8px;overflow:hidden;margin-top:15px}.bar span{display:block;height:100%;background:var(--success-color);border-radius:8px}.section-title{margin:30px 0 13px;font-size:18px;font-weight:600}.energy-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.energy-grid .value{font-size:25px}.notice{margin-top:22px;color:var(--secondary-text-color);font-size:12px;line-height:1.5}.missing{color:var(--secondary-text-color);font-size:14px;font-weight:450}@media(max-width:760px){.page{padding:20px 14px 36px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.energy-grid{grid-template-columns:1fr;gap:10px}.card{padding:15px}.hero{align-items:flex-start;flex-direction:column}}";

class CitroenEc3Panel extends HTMLElement {
  set hass(value) { this._hass = value; this._render(); }
  set panel(value) { this._panel = value; this._render(); }
  _entity(key) {
    const id = this._panel && this._panel.config && this._panel.config.entities && this._panel.config.entities[key];
    return id && this._hass && this._hass.states ? this._hass.states[id] : undefined;
  }
  _escape(value) {
    return String(value).replace(/[&<>"']/g, function(c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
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
  _render() {
    if (!this._hass || !this._panel) return;
    if (!this.shadowRoot) this.attachShadow({mode:"open"});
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
    this.shadowRoot.innerHTML = '<style>' + STYLES + '</style><main class="page">' +
      '<header class="hero"><div><h1>Citroën ë-C3</h1><p class="subtitle">Fahrzeugübersicht</p></div><div class="status"><span class="dot ' + (isOn ? "" : "off") + '"></span>' + motorLabel + '</div></header>' +
      '<section class="grid" aria-label="Fahrzeugdaten">' +
      '<article class="card"><div class="label">🔋 Akkuladestand</div><div class="value">' + this._display("soc","%") + '</div>' + socBar + '</article>' +
      '<article class="card"><div class="label">🛣️ Reichweite</div><div class="value">' + this._display("range","km") + '</div></article>' +
      '<article class="card"><div class="label">🧭 Kilometerstand</div><div class="value">' + this._display("odometer","km") + '</div></article>' +
      '<article class="card"><div class="label">⚡ Ladeleistung</div><div class="value">' + this._display("charging_power","W") + '</div></article></section>' +
      energy + '<p class="notice">Die Werte werden direkt aus den in der Integration ausgewählten Home-Assistant-Entitäten gelesen. Nicht verfügbare Werte werden entsprechend gekennzeichnet.</p></main>';
  }
}
if (!customElements.get("citroen-ec3-panel")) customElements.define("citroen-ec3-panel",CitroenEc3Panel);
