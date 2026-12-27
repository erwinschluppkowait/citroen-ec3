# Citroën ë-C3 – Lovelace Dashboard

Eigenständiges Home-Assistant-Lovelace-Dashboard für den Citroën ë-C3.
Dieses Projekt ist **keine eigene Home-Assistant-Integration** und installiert
keinen Python-Code. Die Fahrzeugdaten kommen ausschließlich aus der vorhandenen
Integration **Stellantis Vehicles / MyCitroën**.

## Ziel

- natives Lovelace-Dashboard ohne zusätzliche Karten-Abhängigkeiten
- Fahrzeug-Cockpit mit SOC, Reichweite, Kilometerstand und Fahrzeugstatus
- Ladeansicht mit Ladeleistung und vorhandenen Energiezählern
- später: Fahrtenbuch und Auswertungen über Home-Assistant-Helfer und Automationen
- vorhandene SV-Dashboard-Installation bleibt unverändert

## Installation

1. Datei `dashboards/citroen_ec3.yaml` in Home Assistant ablegen, z. B. unter
   `/config/dashboards/`.
2. Unter **Einstellungen → Dashboards** ein neues YAML-Dashboard anlegen und
   diese Datei als Konfiguration auswählen.
3. Falls Entitäten bei dir andere IDs haben, die Entity-IDs in der YAML-Datei
   anpassen.

## Verwendete Standard-Entitäten

- `sensor.auto_ec3_batterie`
- `sensor.auto_ec3_reichweite`
- `sensor.auto_ec3_kilometer`
- `binary_sensor.auto_ec3_motor`
- `device_tracker.auto_ec3_fahrzeug`
- `sensor.ec_3_leistung`
- `sensor.ec3_kw_h_geladen_energy_daily`
- `sensor.ec3_kw_h_geladen_energy_monthly`
- `sensor.ec3_kw_h_geladen_energy_yearly`

Die Akkukapazität wird mit **44 kWh** als bekannte feste Größe behandelt.
Ein abweichender Kapazitätswert aus der MyCitroën-/Stellantis-Anbindung wird
nicht zur Berechnung herangezogen.

## Entwicklungsstand

Version 0.6.0 – Neuaufbau als Lovelace-Dashboard. Die YAML-Datei ist ein
Startgerüst für die Fahrzeug- und Ladeansicht. Fahrtenbuch-Automationen,
Persistenz und Statistiken werden erst nach Prüfung der konkreten HA-Entitäten
und einem erfolgreichen Dashboard-Test ergänzt.
