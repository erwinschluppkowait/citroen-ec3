# Citroën ë-C3 – Home Assistant Integration

Home-Assistant-Custom-Integration für den Citroën ë-C3 mit Fahrzeugstatus, Ladeenergiewerten, Fahrtenbuch und eigener Fahrzeugoberfläche.

## Installation über HACS

1. HACS öffnen → Integrationen.
2. Menü oben rechts → Benutzerdefinierte Repositories.
3. Repository-URL `https://github.com/erwinschluppkowait/citroen-ec3` eintragen.
4. Kategorie **Integration** auswählen und hinzufügen.
5. In HACS **Vorabversionen einschließen** aktivieren und die Vorabversion `0.5.0-beta.1` auswählen, sobald GitHub Actions die Veröffentlichung abgeschlossen hat.
6. Home Assistant neu starten.

## Manuelle Installation

1. Ein Home-Assistant-Backup erstellen.
2. Das Release-ZIP herunterladen und entpacken.
3. Den Ordner `custom_components/citroen_ec3` nach `/config/custom_components/` kopieren.
4. Home Assistant neu starten.

Die Integration nicht löschen und den bestehenden Konfigurationseintrag nicht neu anlegen, damit der gespeicherte Fahrtenbuch-Verlauf erhalten bleibt.

## Version 0.5.0-beta.1 – HACS-Beta

Der bisherige Stand 0.4.1-beta.4 enthielt eine grafische Fahrzeugübersicht für den hellblauen Citroën ë-C3 mit Reichweite, Außentemperatur, Akkuladestand, Kilometerstand, Ladeleistung, fest hinterlegter 44-kWh-Akkukapazität und optionalem Fahrzeugstandort.

- Eigener Menüpunkt „Citroën ë-C3“ in der Home-Assistant-Seitenleiste.
- Navigation zwischen Fahrzeugübersicht und Fahrtenbuch.
- Fahrzeugkarte mit dem bereitgestellten hellblauen ë-C3-Bild.
- Die Außentemperatur wird standardmäßig aus `sensor.auto_ec3_temperatur` gelesen und kann in den Integrationseinstellungen angepasst werden.
- Kilometerstand und Ladeleistung bleiben als separate Live-Werte sichtbar.
- Fahrzeugkarte nutzt die volle verfügbare Breite; die Fahrzeugdaten sind als übersichtliches Raster angeordnet.
- Optionaler Fahrzeugstandort kann in den Integrationseinstellungen über eine `device_tracker`-Entität zugeordnet werden. Bestehende Einträge ohne Standort-Zuordnung bleiben kompatibel.
- Die Akkukapazität wird mit den für dieses Fahrzeug hinterlegten 44 kWh angezeigt; der fehlerhafte Kapazitätssensor wird dafür nicht verwendet.
- Optionale Tages-, Monats- und Jahreswerte der geladenen Energie mit zwei Nachkommastellen.
- Fahrtenhistorie mit Datum, Strecke, geschätzter Energie, Verbrauch und SOC-Veränderung.
- Zusammenfassung mit Anzahl der Fahrten, Gesamtstrecke und geschätztem Durchschnittsverbrauch.
- Anzeige einer aktuell laufenden Fahrt mit Startzeit, Start-SOC und Start-Kilometerstand.
- Das bestehende Fahrtenbuch und dessen Home-Assistant-Speicherung werden weiterverwendet; die Oberfläche löscht oder verändert keine Fahrten.
- Der bestehende Lovelace-Dashboard-Aufbau bleibt unabhängig und unverändert.

Automatisierte Python-Tests sowie JavaScript-Syntax- und Panel-Verhaltenstests laufen über GitHub Actions. Ein vollständiger Praxistest auf unterschiedlichen Home-Assistant-Installationen steht noch aus. Bitte zunächst mit einem aktuellen Backup und vorzugsweise in einer Testinstanz verwenden.

## Hinweise zum Fahrtenbuch

Fahrtende wird 46 Minuten nach Motor-Aus abgeschlossen. Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und der angenommenen 44-kWh-Akkukapazität. Rundung der SOC-Anzeige, Rekuperation und zwischenzeitliches Laden können die Werte beeinflussen.


## Fahrtenbuch – interne Speicherung und CSV-Export

Die Fahrtenhistorie wird über Home Assistants `Store` dauerhaft unter einem integrationsspezifischen Speicher-Schlüssel abgelegt. Die bestehende Speicher-Version und der bisherige Schlüssel bleiben erhalten, damit bereits gespeicherte Fahrten aus älteren Beta-Versionen beim Update weiterverwendet werden. Es gibt keine automatische Begrenzung auf die letzten 200 Fahrten mehr.

Im Seitenleistenbereich **Fahrtenbuch** kann die vollständige gespeicherte Historie über **CSV exportieren** als UTF-8-CSV-Datei mit Semikolon-Trennzeichen heruntergeladen und beispielsweise in Excel geöffnet werden. Der Export enthält Start- und Endzeit, Dauer, Kilometerstände, Strecke, SOC-Werte sowie geschätzte Energie und Verbrauch. Textfelder werden gegen Tabellenkalkulations-Formeln abgesichert.

Beim Entladen der Integration werden noch ausstehende Speichervorgänge abgewartet. Schreibvorgänge verwenden unveränderliche Momentaufnahmen und werden serialisiert, damit ein älterer Speichervorgang keinen neueren Datenstand überschreibt.


## Phase 3 – Fahrtenbuch und Verbrauchsanalyse

Die Fahrtenbuchansicht bietet Zeitfilter für 7 Tage, 30 Tage, 8 Wochen oder die gesamte Historie. Kennzahlen zeigen Fahrtenanzahl, Gesamtstrecke und gewichteten Durchschnittsverbrauch des ausgewählten Zeitraums. Ergänzend werden die geschätzte Fahrenergie für heute, den aktuellen Monat und das aktuelle Jahr, der Durchschnitt der letzten zehn Fahrten sowie eine rechnerische Reichweitenhochrechnung auf Basis der fest hinterlegten 44-kWh-Batterie dargestellt.

Abgeschlossene Fahrten lassen sich aufklappen und zeigen Strecke, geschätzte Energie, Verbrauch, SOC-Veränderung, Dauer, Kilometerstände und – falls verfügbar – die Außentemperatur. Bei neuen Fahrten werden Temperaturwerte zu Beginn und Ende erfasst; der Mittelwert wird für den Temperaturvergleich in vier Temperaturbereichen verwendet. Fehlende Temperaturwerte bleiben leer und werden nicht als 0 °C interpretiert.

Der CSV-Export enthält weiterhin immer die vollständige Fahrtenhistorie, unabhängig vom ausgewählten Zeitfilter, und umfasst zusätzlich Start-, End- und Durchschnittstemperatur. Bestehende Fahrten und das bisherige Speicherformat bleiben erhalten.


## Version 0.5.0-beta.1 – Dashboard-Erweiterung

Der Entwicklungszweig `develop/0.5.0-complete-integration` erweitert die bisherige Fahrzeug- und Fahrtenbuchintegration um zusätzliche Dashboard-Datenpunkte.

### Neue optionale Quellen in der Einrichtung

- PV-Erzeugungsleistung
- Hausverbrauch
- Netzeinspeisung / Netzbezug (positiv = Einspeisung, negativ = Bezug)
- Wallbox-Ladeleistung
- PV- und Netz-Ladeenergie für Monat und Jahr
- Kilometer seit der letzten Ladung

### Neue berechnete Entitäten

- Geschätzte PV-Ladeleistung und Netz-Ladeleistung
- PV- und Netz-Ladeanteil in Prozent
- Rechnerische PV- und Netz-Ladekosten für Monat und Jahr
- Rechnerische PV-Ersparnis für Monat und Jahr
- Originale PV-, Haus-, Netz- und Wallbox-Leistungswerte
- Kilometer seit letzter Ladung

Die PV-Aufteilung verwendet die Dashboard-Annahme, dass Netzeinspeisung positiv und Netzbezug negativ ist. Der geschätzte PV-Anteil wird auf die aktuelle Wallbox-Leistung begrenzt. Kosten und Ersparnis verwenden zunächst die bisherigen Dashboard-Ansätze von 0,1274 €/kWh für PV-Strom und 0,2824 €/kWh für Netzstrom.

Die neuen Quell-Entitäten sind optional und können nachträglich in den Integrationseinstellungen zugeordnet werden. Die bisherigen Fahrzeug- und Fahrtenbuchquellen bleiben bestehen. Diese Version ist eine Beta und noch keine als vollständig verifiziert freigegebene 0.5.0.


### Neue Oberfläche in 0.5.0-beta.1

Die Seitenleiste besitzt zusätzlich zur Fahrzeugübersicht und zum Fahrtenbuch die Ansicht **Laden & PV**. Sie zeigt die zugeordneten Live-Leistungswerte, die geschätzte PV-/Netz-Aufteilung der Wallbox-Ladung sowie die rechnerischen Monats- und Jahreskosten und die PV-Ersparnis.


### Veröffentlichung und Installationshinweis

Die Vorabversion wird aus dem geprüften Entwicklungszweig veröffentlicht. GitHub Actions führt vor der Veröffentlichung sowohl die Python-Tests als auch die JavaScript-Syntax- und Paneltests aus. Nur wenn beide Testjobs erfolgreich sind, wird das GitHub-Prerelease `v0.5.0-beta.1` erstellt. HACS kann dieses Prerelease beziehen, wenn Vorabversionen eingeschlossen sind.

Die Beta enthält Fahrzeugübersicht, Fahrtenbuch mit dauerhaft gespeicherter Historie und CSV-Export, Verbrauchs-/Temperaturauswertung, Laden-&-PV-Ansicht sowie eine Kostenvergleichsansicht. PV-Aufteilung und Fahrverbrauch sind Näherungswerte gemäß den im Dashboard dokumentierten Annahmen. Es gibt derzeit keine separate interne Ladezähler-Erfassung; Tages-, Monats- und Jahres-Ladeenergie werden aus den zugeordneten Home-Assistant-Sensoren übernommen.

Vor Installation bitte ein vollständiges Home-Assistant-Backup erstellen. Die bestehende Integration nicht vorher löschen: Die Fahrtenhistorie liegt im Home-Assistant-Store und wird bei einem normalen Update über denselben Integrations-Eintrag weiterverwendet. Die Beta ist noch nicht durch einen Praxistest auf dem produktiven Home Assistant des Entwicklers verifiziert.
