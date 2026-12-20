# Citroën ë-C3 – Home Assistant Integration

Home-Assistant-Custom-Integration für den Citroën ë-C3 mit Fahrzeugstatus, Ladeenergiewerten, Fahrtenbuch und eigener Fahrzeugoberfläche.

## Installation über HACS

1. HACS öffnen → Integrationen.
2. Menü oben rechts → Benutzerdefinierte Repositories.
3. Repository-URL `https://github.com/erwinschluppkowait/citroen-ec3` eintragen.
4. Kategorie **Integration** auswählen und hinzufügen.
5. Für die Beta in HACS **Vorabversionen einschließen** aktivieren und `0.3.1-beta.1` auswählen.
6. Home Assistant neu starten.

## Manuelle Installation

1. Ein Home-Assistant-Backup erstellen.
2. Das Release-ZIP herunterladen und entpacken.
3. Den Ordner `custom_components/citroen_ec3` nach `/config/custom_components/` kopieren.
4. Home Assistant neu starten.

Die Integration nicht löschen und den bestehenden Konfigurationseintrag nicht neu anlegen, damit der gespeicherte Fahrtenbuch-Verlauf erhalten bleibt.

## Version 0.3.1-beta.1 – Vorabversion

Diese Beta enthält:
- Energieanzeigen mit zwei Nachkommastellen, damit kleine Lademengen nicht als 0 kWh erscheinen.
- Korrekte Darstellung der Ladeleistung einschließlich Einheit.
- Eigenständiger Menüpunkt „Citroën ë-C3“ in der Home-Assistant-Seitenleiste.
- Erste grafische Fahrzeugübersicht mit Akkuladestand, Reichweite, Kilometerstand und Ladeleistung.
- Optionale Anzeige der täglich, monatlich und jährlich geladenen Energie.
- Die Oberfläche verwendet die bei der Einrichtung ausgewählten Entitäten.
- Bestehende Entity-IDs und der Storage-Schlüssel des Fahrtenbuchs bleiben unverändert.

Die Beta wurde mit automatisierten Python- und JavaScript-Tests geprüft. Ein vollständiger Praxistest auf unterschiedlichen Home-Assistant-Installationen steht noch aus. Bitte zunächst in einer Testinstanz verwenden.

## Hinweise zum Fahrtenbuch

Fahrtende wird 46 Minuten nach Motor-Aus abgeschlossen. Energie und Verbrauch sind Schätzwerte aus der SOC-Differenz und der angenommenen 44-kWh-Akkukapazität. Rundung der SOC-Anzeige, Rekuperation und zwischenzeitliches Laden können die Werte beeinflussen.
