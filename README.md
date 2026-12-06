# Site Backbone

Ein wiederverwendbarer Website-Builder mit visueller Redaktion, Designsystemen, eigener Veröffentlichung und optionalem Shop. Die Redaktion arbeitet mit einem Entwurf und einem separat gespeicherten öffentlichen Stand.

## Studio starten

Node.js ab 22.12 und npm installieren.

```sh
npm ci
npm run dev
npm test
npm run build
```

- **Seiten** verwaltet Navigation, Footer-Links, Seitenadressen, Meta-Beschreibung und die Abschnitte einer Seite. Abschnitte lassen sich verschieben, duplizieren, ausblenden und wiederherstellen.
- **Blöcke** enthält Hero, Text, Bild und Text, Video, Leistungen, Galerie, Zitat, FAQ, Aufruf, Kontakt, Newsletter, Termine, Produktraster und Einzelprodukt.
- **Medien** nimmt Bilder und Videos auf. Alternativtext, Einpassung und Bildausschnitt sind separat einstellbar. Ein Doppelklick auf Überschrift oder Text im Canvas öffnet die direkte Bearbeitung. Das bestehende Beyond-the-Pose-Format für Fettdruck und Kursivschrift bleibt beim Rendern erhalten.
- **Design** verwaltet Farben, Schriftfamilien, Radien und Abstände. Ein System kann mehreren Websites zugewiesen werden. Webfonts müssen auf der Zielwebsite eingebunden sein.
- **Projekt** exportiert eine editierbare Sicherung mit Websites, Medien und Designsystemen. Die JSON-Datei kann in einem anderen Studio wieder geöffnet werden.

Im statischen Studio speichert IndexedDB Entwürfe im Browser. **Website exportieren** erzeugt ein ZIP mit allen sichtbaren Seiten, Styles und verwendeten lokalen Medien. Entpacke die Dateien in das Veröffentlichungsverzeichnis eines statischen Hosts mit Unterstützung für Verzeichnis-Indizes. Verlinkte HTTPS-Medien bleiben externe Referenzen. In diesem Modus entspricht **Exportierter Stand** genau dem zuletzt erzeugten ZIP.

## Mit eigener Redaktion und Live-Veröffentlichung betreiben

Nach `npm run build` startet `npm run serve` die Node-Anwendung in `apps/host`. Sie nutzt ein persistentes lokales Volume in einer einzelnen Serverinstanz.

| Variable | Funktion |
| --- | --- |
| `BACKBONE_ADMIN_USER` | Redaktions-Benutzername. Voreinstellung `admin`. |
| `BACKBONE_ADMIN_PASSWORD` | Eigenes starkes Passwort mit mindestens 16 Zeichen. Als Deployment-Secret setzen. |
| `BACKBONE_PUBLIC_ORIGIN` | Exakte öffentliche HTTPS-Origin des Servers ohne Pfad. Lokal standardmäßig `http://localhost:3000`. |
| `BACKBONE_DATA_FILE` | Pfad zur Entwurfs- und Veröffentlichungsdatei auf dem persistenten Volume. Standard `backbone-data/workspace.json`. |
| `BACKBONE_SITE_ID` | Optionale ID der Website auf der Root-Adresse. Weitere Websites sind unter `/_backbone/sites/<id>/` erreichbar. |
| `PORT`, `HOST` | Listener des Node-Servers. Standard `3000`, `127.0.0.1`. |

Öffentlich hinter einem HTTPS-Proxy betreiben. Der Redaktionszugang liegt unter `/_backbone/studio/`. Die statische Vorschau von ChatGPT Sites nutzt den Browser-Speicher. Für gemeinsame Entwürfe und die Schaltfläche **Veröffentlichen** ist der Node-Betrieb erforderlich. Die öffentliche Website liest nur den veröffentlichten Stand. Die Redaktion lehnt konkurrierende Schreibvorgänge mit alter Revision ab. Volumensicherung und JSON-Export schützen die redaktionellen Daten bei einem Hostwechsel.

Kontakt- und Newsletterblöcke akzeptieren einen HTTPS-Formular-Endpunkt. Kontakt kann auch per `mailto:` verlinkt werden. Der jeweilige Dienst übernimmt Versand, Datenschutz und gegebenenfalls Double-Opt-in.

## Beyond the Pose übernehmen

1. Im vorhandenen Beyond-the-Pose-Editor eine Redaktionssicherung exportieren.
2. Im Backbone-Studio **Projekt → Beyond-the-Pose-Sicherung importieren** wählen. Die bestehende HTTPS-Adresse angeben, wenn die Sicherung relative Medienpfade enthält.
3. Der Import erstellt eine neue editierbare Website. Er ordnet Texte, Galerien, Bilddarstellung, FAQs und Rechtstexte Bausteinen zu. Die bestehende Terminberechnung überführt aktive Kursserien samt Terminverschiebungen der kommenden 90 Tage in editierbare Einträge.
4. Texte, Medienreferenzen, historische Links, Layout und dynamische Buchungs-/Newsletterfunktionen gegen die bestehende Website abgleichen. Bereits vorhandene Formulardienste über ihre jeweiligen Endpunkte anbinden. Vor dem Domainwechsel aus dem neuen Builder auf einer Vorschau-Domain veröffentlichen.

Die Importvorlage bildet das Inhaltsmodell auf frei kombinierbare Bausteine ab. Einzelne projektspezifische React-Komponenten, die ursprüngliche Seitenanordnung und dynamische Buchungsabläufe brauchen bei einer vollständigen Migration ihre eigene Anpassung. Rich-Text-Grammatik und Kursreihenlogik stammen aus Beyond the Pose, Ausgangsrevision `ee22979`.

## Shop zuschalten

`integrations/commerce` enthält das eigenständige Commerce-Modul mit neutraler Standardoberfläche. Der Next.js-Dienst umfasst Produkt-/Varianteneditor, Bestand, Warenkorb, Stripe Checkout und Webhooks, Bestellverwaltung, Erstattungen und Fördermitgliedschaften. Der Checkout benötigt die in der [Shop-Dokumentation](integrations/commerce/README.md) beschriebenen Anschlüsse und Freigaben.

1. Den Shop als getrennten Next.js-Dienst betreiben oder einen vorhandenen Shop anbinden, der den Katalog über `/api/catalog` bereitstellt. Für jedes neue Shop-Projekt eine eigene Datenbank und eigene Einstellungen verwenden.
2. In der Website-Redaktion unter **Website → Module** den Shop einschalten und seine HTTPS-Adresse eintragen. Im Studio führen **Shop-Verwaltung öffnen** und die Produktlinks zum verbundenen Shop.
3. **Produktraster** oder **Einzelprodukt** einsetzen. Für ein Einzelprodukt kann ein Produkt-Slug aus dem Katalog angegeben werden. Die Bausteine laden Preise, Verfügbarkeit und Produktlinks aus dem veröffentlichten Katalog. Checkout und Zahlstatus bleiben beim Shop. Fördermitgliedschaften bleiben Produkttypen im selben Katalog, ihr Aufnahmeverfahren bleibt im Shop verwaltet.
4. Shop-Branding und Rechtstexte im Shop-Dienst für den jeweiligen Einsatz einrichten. Die Demo enthält neutrale Beispielangebote. Betreiberangaben und Rechtstexte werden pro Installation gepflegt.

Für eine Shop-Website sind kein Prisma oder Stripe im Builder-Frontend erforderlich. Eine Website ohne Shop-Modul blendet Shop-Bausteine auch nach dem Export oder der Veröffentlichung aus.

### Shop separat prüfen

```sh
npm --prefix integrations/commerce ci
npm --prefix integrations/commerce run test
npm --prefix integrations/commerce run typecheck
npm --prefix integrations/commerce run build
```

Mit isoliertem PostgreSQL können die Integrationstests des Shop-Dienstes ausgeführt werden. Stripe-Testschlüssel und ein Test-Webhook sind für einen echten Testkauf erforderlich.

## Paketgrenzen

- `@site-backbone/core` enthält die Design-Tokens und Schnittstellen zur Aktivierung von Modulen.
- `@site-backbone/editor` enthält die Änderungshistorie und die Reihenfolge für asynchrone Schreibvorgänge. Studio und Beyond the Pose verwenden das Paket mit ihren jeweiligen Seitenkomponenten und Speichern.
- `@site-backbone/builder` enthält das validierte Projektmodell, den HTML-Renderer, das Katalog-Frontend und den Beyond-the-Pose-Importer. Der Renderer läuft sowohl im Studio als auch im Node-Host.
- `@site-backbone/shop` definiert die generische Katalogschnittstelle. Die transaktionale Commerce-Implementierung liegt in `integrations/commerce`.

Bestehende Websites können aus demselben Entwurf HTML exportieren, die Backbone-Hostanwendung als Website betreiben oder das Renderer-Paket in ihren eigenen Build einbinden. Updates laufen über neue Versionen dieses Repositories und einen neuen Build der jeweiligen Integration.
