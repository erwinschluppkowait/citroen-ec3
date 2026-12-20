# Citroën ë-C3 – Home Assistant Integration

Home-Assistant-Custom-Integration für den Citroën ë-C3 mit Fahrzeugstatus, Ladeenergiewerten, Fahrtenbuch und eigener Fahrzeugoberfläche.

## Installation über HACS

1. HACS öffnen → Integrationen.
2. Menü oben rechts → Benutzerdefinierte Repositories.
3. Repository-URL `https://github.com/erwinschluppkowait/citroen-ec3` eintragen.
4. Kategorie **Integration** auswählen und hinzufügen.
5. Für die Beta in HACS **Vorabversionen einschließen** aktivieren und `0.4.1-beta.3` auswählen.
6. Home Assistant neu starten.

## Manuelle Installation

1. Ein Home-Assistant-Backup erstellen.
2. Das Release-ZIP herunterladen und entpacken.
3. Den Ordner `custom_components/citroen_ec3` nach `/config/custom_components/` kopieren.
4. Home Assistant neu starten.

Die Integration nicht löschen und den bestehenden Konfigurationseintrag nicht neu anlegen, damit der gespeicherte Fahrtenbuch-Verlauf erhalten bleibt.

## Version 0.4.1-beta.3 – Vorabversion

Diese Beta ergänzt das Fahrtenbuch um eine grafische Fahrzeugkarte mit dem hellblauen Citroën ë-C3, Reichweite, Außentemperatur und Akkuladestand.

- Eigener Menüpunkt „Citroën ë-C3“ in der Home-Assistant-Seitenleiste.
- Navigation zwischen Fahrzeugübersicht und Fahrtenbuch.
- Fahrzeugkarte mit dem bereitgestellten hellblauen ë-C3-Bild.
- Die Außentemperatur wird standardmäßig aus `sensor.auto_ec3_temperatur` gelesen und kann in den Integrationseinstellungen angepasst werden.
- Kilometerstand und Ladeleistung bleiben als separate Live-Werte sichtbar.
- Optionale Tages-, Monats- und Jahreswerte der geladenen Energie mit zwei Nachkommastellen.
- Fahrtenhistorie mit Datum, Strecke, geschätzter Energie, Verbrauch und SOC-Veränderung.
- Zusammenfassung mit Anzahl der Fahrten, Gesamtstrecke und geschätztem Durchschnittsverbrauch.
- Anzeige einer aktuell laufenden Fahrt mit Startzeit, Start-SOC und Start-Kilometerstand.
- Das bestehende Fahrtenbuch und dessen Home-Assistant-Speicherung werden weiterverwendet; die Oberfläche löscht oder verändert keine Fahrten.
- Der bestehende Lovelace-Dashboard-Aufbau bleibt unabhängig und unverändert.

Automatisierte Python-Tests sowie JavaScript-Syntax- und Panel-Verhaltenstests laufen über GitHub Actions. Ein vollständiger Praxistest auf unterschiedlichen Home-Assistant-Installationen steht noch aus. Bitte zunächst mit einem aktuellen Backup und vorzugsweise in einer Testinstanz verwenden.

## Hinweise zum Fahrtenbuch

Fahrtende wird 46 Minuten nach Motor-Aus abgeschlossen. Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und der angenommenen 44-kWh-Akkukapazität. Rundung der SOC-Anzeige, Rekuperation und zwischenzeitliches Laden können die Werte beeinflussen.
