# Citroën ë-C3 – Home Assistant Integration

Home-Assistant-Custom-Integration für den Citroën ë-C3 mit Fahrzeugstatus, Ladeenergiewerten und Fahrtenbuch.

## Installation über HACS

1. HACS öffnen → Integrationen.
2. Menü oben rechts → Benutzerdefinierte Repositories.
3. Repository-URL `https://github.com/erwinschluppkowait/citroen-ec3` eintragen.
4. Kategorie **Integration** auswählen und hinzufügen.
5. Nach Veröffentlichung einer Release-Version in HACS nach „Citroën ë-C3“ suchen und installieren.
6. Home Assistant neu starten.

## Manuelle Installation von Festplatte

1. Das Release-ZIP herunterladen und entpacken.
2. Den Ordner `custom_components/citroen_ec3` nach `/config/custom_components/` kopieren.
3. Home Assistant neu starten.

Vor einem Update ein Home-Assistant-Backup erstellen. Die Integration nicht löschen und den bestehenden Konfigurationseintrag nicht neu anlegen, damit der gespeicherte Fahrtenbuch-Verlauf erhalten bleibt.

## Version 0.2.1

Wartungsupdate auf Basis von 0.2.0. Bestehende Entity-IDs und der Storage-Schlüssel für das Fahrtenbuch bleiben unverändert.

- Laufende Fahrt nach Home-Assistant-Neustart wieder aufnehmen.
- Aktive Fahrt bei vorübergehend fehlendem SOC oder Kilometerstand nicht verwerfen.
- Endzeit, Fahrtdauer sowie Start- und Endkilometerstand ergänzen.
- Verbrauchswerte aus SOC-Änderung und angenommener 44-kWh-Akkukapazität ausdrücklich als Schätzung behandeln.
- Listener und Timer beim Entladen der Integration aufräumen.

Die Verbrauchsberechnung ist eine Näherung. Rundung der SOC-Anzeige, Rekuperation und zwischenzeitliches Laden können die Werte beeinflussen.
