# Prüfstand der Implementierung

## Mapplwein-Inhalte, 8. November 2026

- Texte und Beispieldaten sind auf Mappl Streuobst e.V. aus Bad Camberg,
  die Marke Mapplwein und die Fördermitgliedschaft im Cider Social Club abgestimmt.
  Die Quellen und die Aktualisierung bestehender Seed-Daten sind in
  [content.md](content.md) dokumentiert.
- Die lokale Datenbank wurde mit `npm run db:seed` aktualisiert. Die neuen
  Seitentitel und beide Versionskennzeichnungen wurden direkt aus PostgreSQL gelesen.
- Sechs Tests in `tests/integration/deployment.test.ts` bestanden in einer
  temporären, separaten PostgreSQL-Testdatenbank. Der zusätzliche Test prüft die
  Textaktualisierung, den Erhalt eigener Texte, Preise und Bestände sowie das
  wiederholte Ausführen und den Erhalt gelöschter Produkte.
- Acht Unit-Tests, TypeScript-Prüfung, Produktionsbuild, ESLint für die
  geänderten Dateien und `git diff --check` erfolgreich.
- Beide öffentlichen Playwright-Strecken auf Desktop und Smartphone bestanden.
  Die Startseiten-Screenshots wurden zusätzlich visuell geprüft. Für diesen
  Lauf wurde der bereits erstellte Produktionsbuild verwendet; Chrome benötigte
  einen Start außerhalb der Prozess-Sandbox.
- Der vollständige ESLint-Lauf meldet weiterhin zwei bestehende Fehler in
  unveränderten Dateien: `react-hooks/purity` beim Zeitvergleich in
  `src/app/(public)/mitgliedschaft/[token]/page.tsx` und
  `react-hooks/set-state-in-effect` in
  `src/components/storefront/cart-provider.tsx`.

## Deployment-Einrichtung, 8. November 2026

Die wiederholbare Einrichtung wurde mit einer eigens angelegten lokalen PostgreSQL-Testdatenbank geprüft:

- Fünf neue Datenbanktests bestanden: erstmalige und parallele Einrichtung, erneute Einrichtung ohne Setup-Zugangsdaten, Erhalt bearbeiteter Inhalte/gelöschter Produkte/Passwörter/Sitzungen, Übernahme bestehender Installationen, Rückabwicklung bei fehlenden Zugangsdaten und expliziter Passwortwechsel.
- `npm run build:deploy` führte Migrationen und Einrichtung aus. Der anschließende erneute Aufruf ohne `ADMIN_EMAIL` und `ADMIN_PASSWORD` einschließlich Next.js-Produktionsbuild war erfolgreich.
- `db:seed` und `admin:setup` liefen erneut ohne Passwort und ohne Änderung bestehender Daten durch.
- Acht Unit-Tests, TypeScript-Prüfung, ESLint für die geänderten Skripte/Tests und Formatprüfung erfolgreich.

Die neuen Tests liegen in `tests/integration/deployment.test.ts` und verwenden pro Szenario ein eigenes Schema innerhalb der durch `TEST_DATABASE_URL` angegebenen Testdatenbank. Sie laufen mit `npm run test:integration`. Die Vercel-Konfiguration wurde im Repository hinterlegt; ein externes Deployment wurde für diese Änderung nicht ausgelöst.

## Bisherige Anwendungsabnahme

Geprüft am 7. November 2026 mit Node.js 22.22, Next.js 16.4.5, einer isolierten lokalen PostgreSQL-Datenbank und Google Chrome. Es wurden keine produktiven Konten oder echten Kundendaten verwendet.

| Prüfung | Ergebnis |
| --- | --- |
| Produktionsbuild inklusive Next.js-Typprüfung | Erfolgreich; auch mit konfigurierter Testdatenbank und Authentifizierung |
| `npm run typecheck` | Erfolgreich |
| Unit-Tests | 8 bestanden |
| PostgreSQL-Integrationstests | 9 bestanden |
| Browserprüfungen | 8 bestanden, jeweils öffentliche Strecke, Verwaltung, API-Schutz und Bestell-/Mitgliedschaftsverwaltung auf Desktop und Smartphone |
| `npm audit --omit=dev` | Keine bekannten Schwachstellen gemeldet |
| Vorhandene lokale Vorschau auf Port 3010 | HTTP 200 und aktuelle Cider-Social-Club-Inhalte |

## Nachgewiesene Abläufe

- Öffentliche Navigation, Produktdetail mit Größenwahl, Hinzufügen zum Warenkorb, Mengenänderung und Erhalt nach Neuladen.
- Deaktivierter Checkout, solange Einrichtung/Freigabe fehlt; keine simulierte erfolgreiche Zahlung.
- Admin-Anmeldung über Better Auth mit temporär angelegten Testkonten; geschützte Seiten nach Abmeldung gesperrt; öffentliche Registrierung abgewiesen.
- Produkt mit lokalem vorhandenen Bild, Preis, Variante und Bestand im Admin erstellen; Veröffentlichung im Shop aus derselben PostgreSQL-Datenbank.
- Seitentext ohne Codeänderung speichern und öffentlich anzeigen.
- Bezahlte Testbestellung im Admin öffnen, Versandinformationen speichern und genau eine Versandnachricht in der Outbox einplanen.
- Persönlichen Mitgliedschaftslink verwenden, Beendigungsanfrage speichern, Antrag getrennt aufnehmen und wirksame Beendigung im Admin erfassen.
- Konkurrierende Reservierungen des letzten Artikels lassen nur einen Verkauf zu. Abgelaufene Reservierungen werden einmalig freigegeben.
- Doppelte Event-IDs und verschiedene Zahlungsereignisse derselben Zahlung erzeugen keine zweiten Lagerabzüge oder Zahlungsbestätigungen.
- Falscher Zahlungsbetrag führt zur vollständigen Rückabwicklung der Transaktion.
- Folgebeiträge, Erstbeitragszuordnung und Erstattungen werden idempotent im Zahlungsjournal gespeichert; Folgebeiträge ändern den Aufnahmeentscheid nicht.
- Unklarer Netzwerkfehler beim Stripe-Start erhält die Reservierung; eindeutig abgewiesene Zahlungsstarts geben sie frei.
- Manipulierte Bestelllinks, unautorisierte Uploads, fremde Checkout-Origin, unsignierte Webhooks und unauthorisierte Wartungsaufrufe werden abgewiesen.

Die Stripe-Antworten der Integrationstests sind kontrollierte Mocks auf Service-Ebene. Die Browserprüfungen für bezahlte Bestellungen verwenden explizite Datenbank-Testfixtures. Sie belegen keine tatsächlich bei Stripe durchgeführte Zahlung.

## Noch erforderliche externe Abnahme

- Echte Stripe-Testzahlung einschließlich tatsächlicher Webhook-Zustellung, Zahlungsarten und Vertrags-/Bestellbeschriftung.
- Tatsächliche Resend-Zustellung mit verifizierter Absenderdomain.
- Upload und öffentliche Bildauslieferung im tatsächlich eingerichteten Vercel-Blob-Store.
- Abonnement-Folgeereignisse, Test Clocks, Beitragsausfall und Erstattungen mit dem Ziel-Stripe-Konto.
- Vercel-Deployment, HTTPS-/Domain-Konfiguration, Cron, Backups und Überwachung in der vorgesehenen Betriebsumgebung.
- Freigabe der Vereinsangaben, Rechts-/Steuertexte, Mitgliedschaftsbedingungen, Altersanforderungen und operativen Altersprüfung.

Die Anwendung ist lokal implementiert und überprüfbar. Eine Produktionsfreigabe wird damit nicht behauptet. Die vollständige Konfiguration und die bewusst noch nicht unterstützten Fachfunktionen sind in der README aufgeführt.
