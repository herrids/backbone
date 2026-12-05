# Inhalte von Mapplwein

Mappl Streuobst e.V. ist der Verein aus Bad Camberg im Taunus. Mapplwein
ist die Marke. Der Cider Social Club ist das Angebot für Fördermitglieder
des Vereins. Diese Zuordnung und der Vereinsname folgen der Projektvorgabe.
Die bisherige Website verwendet noch den Namen „Mappl Streuobst Anbau e.V.“.

Die redaktionellen Ausgangstexte greifen die Arbeit des Vereins auf:
Streuobstwiesen erhalten, alte Bäume pflegen, junge Bäume pflanzen und
schützen, gemeinsam ernten und keltern sowie Wissen weitergeben.

Quellen, eingesehen am 8. November 2026:

- [Startseite](https://mapplwein.de/): Die Freunde Martin, Aaron, Paul,
  Philipp und Leon, die Herkunft des Namens und die Verbindung von
  Streuobstpflege und Apfelwein.
- [Streuobstwiesenprojekt](https://mapplwein.de/unsere-streuobst-wiesen/):
  Wiederbelebung der Wiese, Pflege der Altbäume, Nachpflanzungen und
  Schutz der jungen Bäume auf der beweideten Fläche.
- [Erster Jahrgang 2022](https://mapplwein.de/mapplwein/jahrgang-2022/):
  Erste Kelterung mit Äpfeln aus Bad Camberg und Würges.
- [Verein](https://mapplwein.de/projektraum/): Vereinsprojekte umfassen
  auch Kunst und Kultur.
- [Baumschnitt](https://mapplwein.de/baumschnitt/): Weitergabe von
  Wissen zur Obstbaumpflege.
- [Impressum](https://mapplwein.de/impressum/): Kontaktadresse
  Eichendorffstraße 7, 65520 Bad Camberg und gude@mapplwein.de.

Unbekannte Mitgliedsbeiträge, Aufnahmebedingungen, Laufzeiten und
Beendigungsregeln werden nicht als feststehende Konditionen dargestellt.
Die Merch-Produkte bleiben als Beispielentwürfe gekennzeichnet; ihre Preise
und Bestände sind keine bestätigten Vereinsangebote. Das vorhandene Wiesenfoto
bleibt ausdrücklich als Symbolbild beschrieben.

`npm run db:seed` und die Deployment-Einrichtung übernehmen die Texte auch
in bestehende Installationen. Die einmalige Aktualisierung
`system:mappl-content:v2` vergleicht jedes betroffene Feld mit dem archivierten
ursprünglichen Seed in `scripts/lib/mappl-content-v1.json`. Nur unveränderte
Felder werden ersetzt. Eigene Texte, gelöschte Produkte, Preise, Bestände,
rechtliche Freigaben und Checkout-Einstellungen bleiben erhalten.
