# Mapplwein · Mappl Streuobst e.V.

Next.js-Anwendung für **Mappl Streuobst e.V. aus Bad Camberg im Taunus**. **Mapplwein** ist die Marke; der **Cider Social Club** ist das Angebot für Fördermitglieder. Die Anwendung umfasst Vereinswebsite, kleinen Shop, Fördermitgliedschaft und geschützte Verwaltung. Das vorhandene **Mappl-Designsystem** mit Mapplwein-Logo, Fraunces, DM Serif Display, DM Sans, Farbwerten, Shop-Komponenten, shadcn/Base UI und Admin-Tabellen bleibt die gestalterische Grundlage. Die Designsystem-Galerie ist unter `/design-system` erhalten.

Die redaktionellen Inhalte und ihre Quellen von mapplwein.de sind in [docs/content.md](docs/content.md) dokumentiert.

Die Implementierung enthält PostgreSQL-Persistenz, echte Stripe-Checkout-Aufrufe, signierte Webhooks, Bestandsreservierungen, Better-Auth-Login, Bild-Uploads nach Vercel Blob und eine Resend-Outbox. **Ein realer Stripe-Testkauf sowie Zustellung und Upload zu externen Diensten wurden mangels Zugangsdaten noch nicht durchgeführt. Ein Livegang ist noch nicht freigegeben.** Ohne Datenbank zeigt die Website ausdrücklich gekennzeichnete Beispielangebote; sie simuliert keine erfolgreichen Zahlungen oder Admin-Sitzungen.

## Lokal starten

Node.js 22.22+ und npm verwenden.

```sh
npm ci
cp .env.example .env
# .env ausfüllen, siehe unten
npm run dev
```

`http://localhost:3000` öffnet die Website, `/admin` die Verwaltung. Ohne `DATABASE_URL` ist die öffentliche Website als Vorschau nutzbar. Für persistente Bearbeitung und Bestellungen ist PostgreSQL erforderlich. Keine SQLite-/Dateispeicher-Ersatzlösung im Produktionspfad.

### PostgreSQL und Migrationen

Für die lokale Entwicklung steht ein isoliert an Loopback gebundener Docker-Dienst bereit:

```sh
docker compose up -d --wait
npm run db:generate
npm run db:migrate
npm run db:seed
```

Die Verbindung aus `.env.example` passt zum Compose-Standard: `127.0.0.1:55432`, Datenbank und Benutzer `cider`. Der separate Host-Port vermeidet Konflikte mit bereits installierten PostgreSQL-Diensten auf Port 5432. `POSTGRES_PORT` und der Port in `DATABASE_URL` müssen übereinstimmen. Das Compose-Passwort dient nur der lokalen Entwicklung. Bei einem anderen `POSTGRES_PASSWORD` die Datenbank-URL entsprechend ändern. Für verwaltetes Postgres kann `DATABASE_URL` auf einen Pooler zeigen, `DIRECT_DATABASE_URL` optional auf den direkten Migrationszugang. TLS gemäß Anbieter einrichten; Zertifikatsprüfung nicht abschalten.

Die eingecheckte Migration legt alle Tabellen, Indizes und SQL-Prüfbedingungen an. `npm run db:migrate` wendet Migrationen an; **kein** `db push` im produktiven Betrieb. Für Schemaänderungen `npx prisma migrate dev --name beschreibung`, danach `npm run db:generate`. Der generierte Client ist ignoriert und wird auch durch `postinstall` erzeugt.

Das Seed-Skript initialisiert die Datenbank einmalig und speichert dafür eine Kennzeichnung. Weitere Aufrufe aktualisieren einmalig ausschließlich Textfelder, die noch dem ursprünglichen Seed entsprechen. Eigene Bearbeitungen, Preise, Bestände, Freigaben, Passwörter und Sitzungen bleiben erhalten; gelöschte Produkte werden nicht erneut angelegt. Bestehende Installationen ohne Kennzeichnung werden anhand vorhandener Produkte oder Seiten-/Einstellungsdaten erkannt und übernommen. Es legt die drei vorhandenen illustrierten Beispielprodukte (Shirt, Beutel, Cap), ein separates Mitgliedschaftsangebot und redaktionelle Ausgangstexte an. Preise und Bestände sind Beispiele, Mitgliedschaftsbeitrag und rechtsrelevante Bedingungen bleiben unkonfiguriert. Checkout ist standardmäßig gesperrt.

### Initialer Admin

Beim ersten Vercel-Deployment übernimmt `npm run build:deploy` die Admin-Einrichtung automatisch. Dafür `ADMIN_EMAIL` und `ADMIN_PASSWORD` einmalig in der jeweiligen Vercel-Umgebung setzen. Lokal oder zum Anlegen eines weiteren Admins in `.env` vorübergehend setzen:

```dotenv
ADMIN_EMAIL=deine-echte-adresse@example.org
ADMIN_PASSWORD=ein-eigenes-langes-einmaliges-passwort
ADMIN_NAME=Mappl Vereinsverwaltung
```

```sh
npm run admin:setup
```

Mindestens zwölf Passwortzeichen. `admin:setup` legt nur einen fehlenden Administrator samt Better-Auth-Credential an. Bei bestehendem Zugang bleiben Passwort und Sitzungen erhalten, auch wenn noch ein anderes `ADMIN_PASSWORD` gesetzt ist. Der automatische Deployment-Schritt überspringt die Admin-Einrichtung vollständig, sobald ein Admin mit Passwortzugang existiert; weitere Deployments benötigen keine `ADMIN_*`-Variablen. Danach `ADMIN_PASSWORD` aus `.env` bzw. Vercel entfernen.

Für einen bewussten Passwortwechsel `ADMIN_EMAIL` und das neue `ADMIN_PASSWORD` in einer vertrauenswürdigen lokalen Umgebung gegen die gewünschte Datenbank setzen und ausführen:

```sh
npm run admin:reset-password
```

Nur dieser Befehl ersetzt das Passwort und widerruft die Sitzungen dieses Admins. Anschließend das Passwort wieder aus der Umgebung entfernen. Es gibt **keine öffentliche Registrierung**, kein mitgeliefertes Standardpasswort und keinen anonymen Demo-Admin. Anmeldung über `/admin/login`. Self-Service-Passwortreset und MFA sind noch nicht eingerichtet.

## Umgebungsvariablen

CLI-Skripte und Prisma laden `.env`. Next.js unterstützt zusätzlich `.env.local`; widersprüchliche doppelte Konfiguration vermeiden.

| Variable | Zweck |
| --- | --- |
| `DATABASE_URL` | PostgreSQL-Verbindung für Anwendung und Better Auth |
| `POSTGRES_PORT` | Lokaler Docker-Host-Port, standardmäßig `55432` |
| `DIRECT_DATABASE_URL` | Optionaler direkter Zugang für Migrationen |
| `APP_URL` | Kanonische Origin inklusive Schema/Port, ohne abschließenden Slash; lokal `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Zufälliges Geheimnis mit mindestens 32 Zeichen |
| `ORDER_ACCESS_SECRET` | Separates zufälliges Geheimnis mit mindestens 32 Zeichen für persönliche Bestell-/Mitgliedschaftslinks |
| `STRIPE_SECRET_KEY` | Zunächst Stripe-Testschlüssel, später separat Live-Schlüssel |
| `STRIPE_WEBHOOK_SECRET` | Signaturgeheimnis genau des verwendeten Webhook-Endpunkts |
| `RESEND_API_KEY` | Schlüssel des Transaktions-E-Mail-Dienstes |
| `EMAIL_FROM` | Absender auf einer verifizierten Resend-Domain |
| `BLOB_STORE_ID` | ID des verbundenen öffentlichen Vercel-Blob-Stores; Uploads nutzen bevorzugt Vercel OIDC |
| `VERCEL_OIDC_TOKEN` | Von Vercel verwalteter OIDC-Token; kann zur Laufzeit auch über den Vercel-Request-Kontext bereitstehen. Nicht manuell setzen |
| `BLOB_READ_WRITE_TOKEN` | Optionaler Fallback für Umgebungen ohne Vercel OIDC |
| `CRON_SECRET` | Separates zufälliges Geheimnis, mindestens 32 Zeichen; Autorisierung des Wartungsendpunkts |
| `SITE_INDEXABLE` | Erst nach Freigabe auf `true` setzen, sonst `noindex` und Robots-Sperre |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Erster Deployment-/Admin-Setup; Passwort danach entfernbar. Expliziter Passwortwechsel über `admin:reset-password` |

Geheimnisse z. B. mit `openssl rand -base64 48` unabhängig erzeugen. Sie gehören nie in `NEXT_PUBLIC_*`, Git, Browser-Logs oder Screenshots. `ORDER_ACCESS_SECRET` stabil halten: Rotation entwertet bestehende persönliche Links. Fehlende Integrationen werden nicht durch Fake-Erfolg ersetzt.

## Verwaltung und Freischaltung

1. Admin einrichten und anmelden.
2. Unter **Einstellungen** tatsächlichen Betreiber, Anschrift, E-Mail, Lieferzeiten, Versandkosten samt steuerlicher Behandlung und/oder Abholung hinterlegen.
3. Unter **Inhalte & Bilder** Startseite, Über-uns- und Mitgliedschaftsseite, FAQs und Bilder pflegen. Für Rechtstexte nur geprüfte Fassungen eintragen; Version/Stand setzen und separat freigeben.
4. Unter **Produkte & Bestand** echte Angebote mit Bildbeschreibung, Bild, Preis, Steuerhinweis und Varianten anlegen. Bestandsführung bei physischen Waren aktivieren. Veröffentlichen lässt das Produkt unmittelbar im Shop erscheinen; Featured-Produkte erscheinen auf der Startseite.
5. Mitgliedschaft separat als `MEMBERSHIP` verwalten: Beitrag, Laufzeit in Monaten, optionaler wiederkehrender Einzug, Beitragsintervall, Aufnahmeverfahren, Bedingungen, Verlängerung, Beendigung und erforderliche Daten. Die Vorgabe ist **separate manuelle Aufnahme**.
6. Externe Dienste konfigurieren und Webhook-Abnahme durchführen. Erst dann rechtliche Gesamtfreigabe und Checkout unter **Einstellungen** aktivieren.

Beispielprodukte bleiben im Live-Modus immer gesperrt. Für kontrollierte Stripe-Testkäufe kann **Beispielprodukte im Testmodus zulassen** aktiviert werden; vollständige Preis-/Steuerangaben und freigegebene Testbedingungen werden dennoch verlangt. Verwende hierfür ausschließlich eine isolierte Testumgebung. Ein Testschlüssel wird am Präfix `sk_test_` erkannt; eingeschränkte `rk_test_`-Schlüssel werden für diese Demoausnahme nicht freigegeben.

### Bestellungen, Bestand und Erstattungen

- Bestellungen werden vor Start der Zahlungsseite mit eindeutigem Schlüssel und Nummer, unveränderlichen Positions-/Preis-/Steuer-Snapshots und bestätigten Rechtstexten gespeichert. Erst bestätigte Stripe-Zahlung setzt sie auf bezahlt.
- Verfügbarkeit = physischer Bestand minus reservierter Menge. Reservierung erfolgt atomar in einer serialisierbaren Transaktion. SQL-Constraints verhindern negative Bestände und Reservierungen oberhalb des Bestands.
- Eine bezahlte Position reduziert Bestand und Reservierung genau einmal. Abgelaufene oder fehlgeschlagene Zahlungen geben Reservierungen genau einmal frei. Unklare externe Fehler halten Reservierungen vorsichtshalber zurück; **nicht blind per Zeitablauf freigeben**.
- Die Admin-Liste bietet Suche/Statusfilter innerhalb der angezeigten 50er-Seite, Details, getrennte Rechnungs-/Lieferdaten, Versand-/Abholbestätigung und ausstehende Zahlungen stornieren. Versand benötigt Dienst und Sendungsnummer; Tracking-URL ist optional.
- Eine Stornierung schließt zuerst die Stripe-Zahlungsseite. Bereits verarbeitete Zahlungen müssen erstattet werden.
- Die Admin-Oberfläche beauftragt die **vollständige verbleibende Erstattung** einer zugeordneten PaymentIntent-Zahlung. Teilrückzahlungen im Stripe-Dashboard werden per Webhook synchronisiert. Abonnementrechnungen werden einschließlich PaymentIntent-Zuordnung und Erstattungsstand in der Mitgliederverwaltung geführt; dort kann der verbleibende Rechnungsbetrag erstattet werden. Ist eine externe Rechnung noch nicht synchronisiert, im Stripe-Dashboard bearbeiten. Rückerstattung ist keine automatische Wiedereinlagerung; Retouren bewusst im Bestand erfassen.
- Mitgliedschaftsaufnahme, Beendigung und Zahlungsstatus bleiben getrennt. Ablehnung erstattet keinen Beitrag automatisch. Ein gestoppter Stripe-Einzug beendet keine Vereinsmitgliedschaft automatisch.
- Der persönliche Mitgliedschaftslink nimmt Beendigungsanfragen entgegen und bestätigt den Eingang. Ein Admin legt das wirksame Datum nach den geltenden Bedingungen fest und stoppt einen wiederkehrenden Einzug gegebenenfalls zum Periodenende. Das konkrete automatische Fristen-/Kündigungsmodell und etwa erforderliche besondere Kündigungsoberflächen müssen vor Livegang fachlich festgelegt und geprüft werden.

## Stripe einrichten

Implementiert ist **Stripe Hosted Checkout** mit Karte, EUR und deutschen Adressen. Physische Waren verwenden `payment`, wiederkehrende Beiträge `subscription`. Einmalige Mitgliedsbeiträge verwenden `payment`. Mitgliedschaften werden immer einzeln und getrennt von Waren abgeschlossen. Kein gemeinsamer Waren-/Abo-Warenkorb.

Preise werden aus der Datenbank gelesen, niemals vom Browser übernommen. Beträge sind ganzzahlige Euro-Cents. Produkt- und Versandpreise sind Bruttobeträge mit konfigurierter enthaltener Steuer. Steueranteile werden für Snapshots berechnet. Stripe Tax wird nicht automatisch eingeschaltet; die Anwendung entscheidet keine steuerliche Einstufung. Unterschiedliche Versandsteuer-Aufteilungen für gemischte Warenkörbe benötigen fachliche Prüfung und gegebenenfalls Erweiterung. Keine automatische Spendenbehandlung, Spendenquittung oder Buchhaltungsintegration.

### Lokal mit Stripe CLI

```sh
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Das ausgegebene `whsec_…` als `STRIPE_WEBHOOK_SECRET` eintragen und den Dev-Server neu starten. Testschlüssel aus demselben Stripe-Konto verwenden.

Abonnierte Events:

```text
checkout.session.completed
checkout.session.async_payment_succeeded
checkout.session.async_payment_failed
checkout.session.expired
customer.subscription.created
customer.subscription.updated
customer.subscription.deleted
invoice.paid
invoice.payment_failed
charge.refunded
```

In Stripe Workbench einen HTTPS-Endpunkt auf `https://eure-domain/api/stripe/webhook` anlegen. Das dortige Signaturgeheimnis unterscheidet sich von dem der lokalen CLI. Test und Live getrennt konfigurieren. Die installierte Stripe-SDK-Version und ihr voreingestelltes API-Schema sind im Lockfile fixiert; beim Aktualisieren Webhook- und Subscription-Typen erneut prüfen.

Der Handler verifiziert den **unveränderten Request-Body**. Event-IDs werden zusammen mit den Zustandsänderungen in einer DB-Transaktion gespeichert. Verschiedene Events derselben Zahlung können den bezahlten Übergang ebenfalls nur einmal ausführen. Fehlgeschlagene Verarbeitung antwortet mit 500, damit Stripe erneut zustellt. Aktuelle Stripe-Objekte werden geladen, um verspätete Zustellungen zu berücksichtigen. Beitragsrechnungen werden nach eindeutiger Invoice-ID gespeichert. Die Erstbeitragsrechnung wird der Bestellung zugeordnet; Folgebeiträge fließen separat in die Zahlungseingänge ein. Teil-/Vollerstattungen werden sowohl in der passenden Rechnung als auch gegebenenfalls der Erstbestellung synchronisiert.

### Reale Abnahme mit Testschlüsseln

Diese Abnahme erfordert eure Credentials und ist noch offen:

1. Echte Testprodukte und isoliert freigegebene Testbedingungen anlegen, Checkout aktivieren.
2. Als Gast Variante und Menge wählen, Rechnungsadresse und ggf. Lieferadresse angeben.
3. Über die echte Stripe-Seite bezahlen; Testkarte aus der offiziellen Stripe-Dokumentation verwenden.
4. Bestellnummer, Zahlung, Snapshots, Bestandsabzug und Bestätigung prüfen.
5. Dasselbe Event mit `stripe events resend` erneut zustellen; Bestand, Bestellung und Bestätigungs-Mail dürfen nicht dupliziert werden.
6. Zahlung abbrechen/ablaufen lassen, Reservierungsfreigabe und Stornierung prüfen.
7. Manuelle Mitgliedschaft bezahlen: Beitrag bezahlt, Aufnahme weiter offen. Erst im Admin aufnehmen.
8. Mit Stripe Test Clocks wiederkehrende Zahlung, Fehlzahlung und Beendigung testen; Folgebeiträge dürfen keine neue Aufnahme erzeugen.
9. Versandbestätigung, Voll-/Teilrückerstattung, Resend-Zustellung und Blob-Upload mit den tatsächlich verwendeten Konten prüfen.

Referenzen: [Stripe Fulfillment](https://docs.stripe.com/checkout/fulfillment), [Subscription-Webhooks](https://docs.stripe.com/billing/subscriptions/webhooks), [Better Auth](https://better-auth.com/docs/adapters/prisma), [Prisma 7](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference).

## E-Mails und Wartung

E-Mails werden transaktional in `OutboxEmail` gespeichert. Resend erhält einen stabilen Idempotenzschlüssel je Nachricht. Versandfehler gehen nicht zulasten bestätigter Zahlungen. Der Admin sieht ausstehende Nachrichten und kann den Versand erneut anstoßen. Die Wartungsroute `/api/cron` wird mit `Authorization: Bearer <CRON_SECRET>` aufgerufen. Sie versendet offene Nachrichten, synchronisiert ausstehende Stripe-Sessions und entfernt alte Rate-Limit-Zähler. Dauerhaft fehlgeschlagene Nachrichten (20 Versuche) und lange ungeklärte Zahlungsstarts benötigen Betriebsüberwachung; Resend garantiert die Provider-Idempotenz nur innerhalb seines Aufbewahrungsfensters.

`vercel.json` plant die Wartung alle zehn Minuten. Dafür einen Vercel-Tarif mit dieser Cron-Frequenz verwenden; auf Tarifen ohne diese Möglichkeit einen externen Scheduler mit Bearer-Header einrichten. Ohne funktionierenden Scheduler bleiben Webhooks aktiv, aber E-Mail-Retries und die zusätzliche Zahlungssynchronisation sind unvollständig.

## Bilder und Datenschutz

Produkt-/Galeriebilder werden in einem **öffentlichen** Vercel-Blob-Store gespeichert. Die autorisierte Upload-Route prüft Größe, Dateityp und Dateisignatur und verwendet zufällige Dateinamen. JPG/PNG/WebP bis 4 MB; aktive SVG-Uploads sind gesperrt. Vertrauliche Dokumente gehören nicht in diesen Store. Das Entfernen eines Bildes im Editor löst keine Blob-Löschung aus; ungenutzte Dateien bewusst über den Speicheranbieter bereinigen.

Den öffentlichen Blob-Store im Vercel-Dashboard mit dem Projekt und den benötigten Umgebungen verbinden und anschließend neu deployen. Das installierte Blob-SDK authentifiziert sich automatisch über `BLOB_STORE_ID` und den von Vercel verwalteten `VERCEL_OIDC_TOKEN`; ein manueller `BLOB_READ_WRITE_TOKEN` ist dafür nicht erforderlich. Das SDK übernimmt auch die Token-Erneuerung. `BLOB_WEBHOOK_PUBLIC_KEY` prüft Signaturen von Upload-Webhooks und ist kein Upload-Zugangsschlüssel; die aktuelle serverseitige Upload-Route benötigt ihn nicht. Für lokale OIDC-Uploads auch die Umgebung Development verbinden, das Projekt mit `vercel link` verknüpfen und mit `vercel env pull .env.local` die Entwicklungsvariablen laden; danach Next.js neu starten. Alternativ bleibt `BLOB_READ_WRITE_TOKEN` als Fallback möglich. Siehe [Vercel Blob: Authentifizierung](https://vercel.com/docs/vercel-blob/using-blob-sdk#authentication).

Bei fehlgeschlagenen Uploads zeigt der Admin die gekürzte Blob-SDK-Meldung mit ausgeblendeten Zugangstokens. Unerwartete Fehler werden als `image_upload_failed` mit Verarbeitungsschritt und Fehlertyp protokolliert; Datenbankdetails, vollständige Fehlerobjekte und Stacktraces werden dabei nicht ausgegeben. Die OIDC- und Fehlerbehandlung lässt sich mit `npm run test:blob` gegen einen lokalen Testserver prüfen.

Die Website verwendet lokale Fonts, lokale Beispielbilder und keine eingebauten Analytics, Werbetracker oder Newsletter. Warenkorb-IDs und Mengen liegen im Browser, keine Adress-/Zahlungsdaten. Admin-Sitzungen sind serverseitig geprüft, mit Better-Auth-Cookies und Datenbank-Rate-Limits. Bestell-/Mitgliedschaftslinks sind geheimzuhaltende Zugriffstoken. Bestätigte Rechtstextfassungen werden zusätzlich vollständig in die Zahlungsbestätigungs-E-Mail aufgenommen. Nach außen werden keine kompletten Fehler, Secrets oder Zahlungsdaten geloggt. Personenbezogene Daten stehen nur im geschützten Admin oder über den persönlichen Link zur Verfügung.

Auftragsverarbeitung, Datenschutzhinweise, Datenregionen, Backups, Aufbewahrungs-/Löschfristen, Auskunfts-/Löschprozesse und Zugriffsbefugnisse organisatorisch festlegen. Ein automatisierter Lösch-/Exportprozess ist noch nicht enthalten. Eine Einwilligungsverwaltung muss ergänzt werden, falls später zustimmungspflichtige Dienste eingebaut werden. Die vorhandenen technischen Maßnahmen ersetzen keine rechtliche Datenschutzprüfung.

## Tests und Qualität

Der konkrete Prüfstand und die Grenzen der bisherigen Abnahme stehen in [docs/verification.md](docs/verification.md). Die Architekturentscheidung ist in [docs/architecture.md](docs/architecture.md) erläutert.

```sh
npm test
npm run typecheck
npm run build
```

Die Unit-Tests prüfen Warenkorbaggregation, getrennte Mitgliedschaftsabrechnung, Sperren für Demo-/Alkoholangebote, Steuerbeträge, Einwilligung und Monats-/Schaltjahresgrenzen.

Integrationstests erfordern eine **separate Datenbank mit Namen auf `_test`**:

```sh
# Erst Migrationen und Seed gezielt auf die Testdatenbank anwenden.
DATABASE_URL=postgresql://.../cider_test npm run db:migrate
DATABASE_URL=postgresql://.../cider_test npm run db:seed
TEST_DATABASE_URL=postgresql://.../cider_test npm run test:integration
TEST_DATABASE_URL=postgresql://.../cider_test npm run test:e2e
```

PostgreSQL-Integrationstests prüfen konkurrierenden Kauf des letzten Artikels, idempotente Events, Rückabwicklung abgelaufener Reservierungen, Preis-Snapshots, manuelle/automatische Aufnahme, Folgebeiträge, Erstattungen, unklare Zahlungsstarts, Token-Manipulation und Zurückweisung falscher Zahlungsbeträge. Die Stripe-Antworten in diesen Tests sind gezielt gemockt; das ist kein Nachweis eines realen Testkaufs.

Playwright verwendet lokal installiertes Google Chrome, baut und startet die Anwendung auf Port 3100 und prüft Desktop und Smartphone. Browser-Tests erstellen temporäre Administratoren/Produkte in der Testdatenbank und entfernen sie wieder. Sie prüfen Navigation, Galerie-/FAQ-Interaktion, Warenkorbpersistenz, Admin-Schutz, Produktveröffentlichung, Inhaltsänderung, Versandbestätigung, Aufnahme-/Beendigungsentscheid, persönliche Beendigungsanfrage und API-Schutz. Optional [Playwright-Browser installieren](https://playwright.dev/docs/browsers) und `channel` in der Konfiguration anpassen, wenn Chrome nicht vorhanden ist.

## Deployment auf Vercel

GitHub-Repository: [mapplwein/mappl-web](https://github.com/mapplwein/mappl-web).

1. PostgreSQL (z. B. Neon über Vercel Marketplace), öffentlichen Vercel-Blob-Store, Stripe und Resend bereitstellen. Datenregionen und Verträge prüfen. Es wurden durch diese Umsetzung keine externen Ressourcen gebucht oder produktiv veröffentlicht.
2. Repository als Next.js-Projekt importieren. Node 22, Installation `npm ci`. `postinstall` erzeugt Prisma. `vercel.json` legt dauerhaft `npm run build:deploy` als Build-Befehl fest und überschreibt damit auch einen bereits im Dashboard eingetragenen Build-Befehl. Kein manuelles Umschalten für die Ersteinrichtung.
3. Variablen in Production und Preview getrennt setzen. `APP_URL` muss zur tatsächlichen Origin passen. Vorschauen mit separaten Daten und Testschlüsseln betreiben; keine Produktionsdatenbank verwenden.
4. `build:deploy` führt vor dem Next.js-Build automatisch `db:migrate` und `db:setup` aus. Es benötigt `DATABASE_URL` und verwendet für Migrationen und Einrichtung optional `DIRECT_DATABASE_URL`. Auf einer neuen Datenbank werden Ausgangsdaten und der erste Admin angelegt. Fehlen dafür `ADMIN_EMAIL` oder ein mindestens zwölf Zeichen langes `ADMIN_PASSWORD`, schlägt die Einrichtung fehl und wird vollständig zurückgerollt.
5. Die Einrichtung ist durch eine PostgreSQL-Transaktionssperre gegen parallele Aufrufe geschützt. Eigene Inhalte, Katalogänderungen, Admin-Passwörter und Sitzungen bleiben erhalten; unbearbeitete Seed-Texte werden einmalig auf die Mapplwein-Inhalte aktualisiert; Beispielprodukte werden nur bei der Ersteinrichtung angelegt. `ADMIN_PASSWORD` nach erfolgreicher Ersteinrichtung aus Vercel entfernen. Neue Migrationen müssen mit der noch laufenden Anwendung kompatibel sein, da sie vor dem Build angewendet werden; Preview verwendet eine eigene Datenbank. Ein normaler lokaler `npm run build` verändert keine Datenbank.
6. Stripe-HTTPS-Webhooks und Cron-Authentifizierung einrichten, Absender verifizieren, Zugriff auf Blob testen.
7. Nach fachlicher Freigabe Inhalte und Angebote aktivieren; reale Testabnahme durchführen; danach bewusst auf Live-Schlüssel wechseln und erneut prüfen.
8. `SITE_INDEXABLE=true` erst nach Freigabe. Backups und Wiederherstellung, Stripe-/Resend-Ausfälle, ausstehende Reservierungen/Outbox-Nachrichten und Webhook-Fehler überwachen.

## Vor Livegang noch offen

- Register- und Vertretungsangaben sowie etwaige Social-Links ergänzen. Vereinsname ist gemäß Projektvorgabe Mappl Streuobst e.V.; die Kontaktanschrift und gude@mapplwein.de stammen von der bisherigen Website.
- Eigene Vereinsfotos mit Nutzungsrechten, weitere Teamvorstellungen und freigegebene Mitgliedschaftsbedingungen ergänzen. Vereinsgeschichte, Streuobstarbeit und Herkunft sind anhand von mapplwein.de eingearbeitet. Das vorhandene Wiesenfoto ist ein **Symbolbild**, kein belegter Vereinsort.
- Echte Produkte, Größen, Materialien, Preise, Pflichtangaben, Bestände, Lieferzeiten und steuerliche Behandlung prüfen. Die drei illustrierten Angebote sind keine echten Produktversprechen.
- Mitgliedsbeiträge gegenüber Warenverkauf/Spenden einordnen. Aufnahmeverfahren, Beitrag, Mindestlaufzeit, Beitragsintervall, Verlängerung, Ablehnung/Erstattung und wirksame Beendigung verbindlich festlegen. Wiederkehrender Stripe-Einzug läuft bis zur expliziten Stopp-Anweisung; er bildet nicht automatisch jede beliebige Satzungsregel ab.
- Impressum, Datenschutz, Widerruf, AGB (wenn verwendet), Versand-/Zahlungsinformationen, Vertragsschluss und Bestell-/Mitgliedschaftsbeschriftung rechtlich prüfen. Der derzeitige Checkout setzt konfigurierte AGB voraus; ein bewusst AGB-freier Betrieb erfordert Anpassung der Zustimmung/Prüfung.
- Bei Alkohol das zutreffende Mindestalter ausdrücklich je Produkt hinterlegen und ein tatsächlich funktionierendes, geprüftes Altersprüfverfahren bei Bestellung **und Übergabe** einrichten. Ein Bestätigungsfeld ist keine Identitäts-/Altersverifikation. Alkoholangebote bleiben bis zur administrativen Bestätigung gesperrt.
- Falls nach eurem Mitgliedschaftsmodell besondere öffentliche Kündigungsformulare/-buttons erforderlich sind, deren konkrete Pflichtfelder, Rechtswirkung und Bestätigung umsetzen. Der vorhandene persönliche Anfrageprozess wird nicht als universell rechtskonforme Kündigungslösung behauptet.
- Externe Credentials, echte Testzahlungen, E-Mail-Zustellung, Uploads, Rückerstattungen und wiederkehrende Rechnungen mit euren Konten abnehmen.
- Digitale Download-Auslieferung/Lizenzverwaltung ist nicht implementiert; `DIGITAL` ist im Datenmodell vorbereitet, der Verkauf dieses Typs bleibt gesperrt.
- Rechnungs-/Buchhaltungsexport, steuerlich geprüfte Rechnungsdokumente, automatisierte Retouren, Spendenquittungen und Events sind nicht Teil der implementierten Abläufe.

## Struktur

```text
prisma/                       Schema, Migrationen und Bestands-Constraints
scripts/                      Seed und kontrolliertes Admin-Setup
src/app/(public)/             Website, Shop, Checkout und persönliche Links
src/app/admin/                Login und geschützte Verwaltung
src/app/api/                  Checkout, Stripe, Bild-Upload, Auth und Wartung
src/components/shop/          Vorhandene ProductCard, Price und Auswahlkomponenten
src/components/admin/         Vorhandene Tabellen, StatusBadge und StatCard
src/components/storefront/    Öffentliche Kompositionen und Warenkorb
src/components/management/    Persistente Verwaltungsformulare
src/lib/commerce/             Gemeinsame Typen, Zod-Validierung und Geschäftsregeln
src/lib/server/               Autorisierung, DB, Checkout, Webhooks und E-Mail-Outbox
tests/                        Unit-, PostgreSQL- und Browser-Tests
```

## Assets & Lizenzen

Mapplwein-SVG unverändert aus dem bestehenden Projekt unter `public/brand/mapplwein-logo.svg`. Produktillustrationen sind bestehende Projekt-SVGs. Apfel- und Glaszeichen bleiben dekorative Komponenten. Lokale Schriften und OFL-Lizenzen liegen unter `public/fonts`. Das bestehende Wiesenfoto stammt laut ursprünglicher Projektdokumentation aus [Unsplash](https://unsplash.com/s/photos/apple-tree), Bild `photo-1633545382904-5e97dedc6e19`. Lizenz-/Herkunftsangaben der bestehenden Bibliotheken bleiben in den Paketen erhalten.

## Abhängigkeitsprüfung

Die hinzugefügte Vercel-Blob-Abhängigkeitskette pinnt intern eine ältere Zod-Version. Ein gezielter npm-Override verwendet dort dieselbe gepatchte Zod-4-Version wie die Anwendung. `npm audit --omit=dev` meldete bei der abschließenden Prüfung keine bekannten Schwachstellen. Für die bestehenden Entwicklungswerkzeuge (`shadcn`, ESLint-/TypeScript-Werkzeuge) verbleiben Audit-Hinweise zu `deepmerge` und `minimatch`; deren vorgeschlagene automatische Behebung würde inkompatible Hauptversionen installieren und wurde nicht erzwungen. Sie werden nicht als Anwendungsabhängigkeiten ausgeliefert. Audit bei Dependency-Updates erneut ausführen.
