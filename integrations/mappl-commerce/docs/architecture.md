# Architekturentscheidung

Das Repository war eine Next.js-16.4.5-Designsystem-Anwendung ohne Persistenz oder Backend. Bestehende Benutzeränderungen am Logo, der Galerie, Dokumentation und Navigation wurden beibehalten.

Als vollständige Commerce-Engines wurden [Medusa](https://docs.medusajs.com/learn/introduction/architecture) und [Saleor](https://docs.saleor.io/developer/extending/apps/overview) geprüft. Beide können Katalog, Zahlung und Erweiterungen abbilden; sie würden hier einen zusätzlichen Commerce-Backend-/Integrationslebenszyklus und die Synchronisierung mit der eigenen Mitgliederverwaltung einführen. Für das bewusst kleine Sortiment wird deshalb ein einzelnes Next.js-Projekt mit PostgreSQL/Prisma betrieben. Die besonders sensiblen Standardfunktionen werden an Better Auth (Authentifizierung), Stripe Hosted Checkout/Billing (Zahlung) und Resend (Zustellung) delegiert. Bestandsreservierung, Auftragssnapshots, Aufnahmeverfahren und schlankes CMS bleiben in einem transaktionalen Datenmodell.

Diese Entscheidung bedeutet auch, dass keine vollständige Commerce-Engine Rechnungswesen, Retouren, deutsche Rechtsanforderungen oder besondere Satzungsregeln automatisch übernimmt. Die präzisen technischen und fachlichen Grenzen sind in der README dokumentiert. Bei deutlich größerem Sortiment, mehreren Steuer-/Versandregionen, komplexen Rabatten oder Buchhaltungsanforderungen sollte eine Commerce-Engine erneut bewertet werden.

## Zahlungs- und Bestandsgrenzen

```mermaid
sequenceDiagram
    participant Kunde
    participant Next as Next.js
    participant DB as PostgreSQL
    participant Stripe
    Kunde->>Next: Variante, Menge, Adressen, Zustimmung
    Next->>DB: Serialisierbar: Preise lesen, Bestand reservieren, Auftrag + Snapshots
    Next->>Stripe: Checkout mit stabiler Idempotenz-ID
    Stripe-->>Kunde: Gehostete Zahlungsseite
    Stripe->>Next: Signiertes Webhook-Ereignis
    Next->>Stripe: Aktuellen Zahlungsstatus lesen
    Next->>DB: Eine Transaktion: Event-ID, Zahlungsübergang, Lagerabzug, E-Mail-Outbox
    Next-->>Stripe: 200 erst nach erfolgreichem Commit
    Kunde->>Next: Persönliche Bestellansicht
    Next-->>Kunde: Bestätigter Status oder ausstehende Prüfung
```

Der Checkout vertraut keinen Browser-Preisen. Doppelte Warenkorbzeilen werden vor der Reservierung zusammengeführt. Eindeutige Event-IDs und konditionale Zustandsübergänge verhindern doppelte Lager-/E-Mail-Effekte. SQL-Constraints und serialisierbare Wiederholungen schützen vor gleichzeitigem Zugriff auf den letzten Artikel.

Die Rückkehr von Stripe bestätigt keinen Zahlungserfolg. Die Bestellansicht liest nur gespeicherte, verifizierte Zustände. Ein zusätzlicher Scheduler gleicht fehlende Webhooks ab; ungeklärte Netzwerkfehler geben keine potenziell verkaufte Ware frei.

## Mitgliedschaft

`admission` beschreibt den Vereinsentscheid, `billingStatus` die Zahlung, `cancelAtPeriodEnd` den Stripe-Einzug. Diese Zustände sind unabhängig. Nur eine explizit konfigurierte automatische Aufnahme darf beim ersten Zahlungserfolg eine Aufnahme auslösen. Folgebeiträge ändern keinen Aufnahmeentscheid.

## Zugriff

Jede Admin-Mutation und jede geschützte Datenseite prüft die serverseitige Better-Auth-Sitzung und die Admin-Rolle. Die Anmeldung hat persistente Rate-Limits; öffentliche Registrierung ist ausgeschaltet. Die Upload-Route prüft zusätzlich Origin und Dateisignatur. Next.js schützt Server Actions durch Origin-Abgleich. Persönliche Bestell-/Mitgliedschaftsseiten benötigen einen HMAC-signierten Link und setzen No-Index/No-Referrer.

## Gestaltung

Vorhandene Farb- und Schrift-Tokens, originales SVG-Logo, shadcn/Base-UI-Primitiven und die Shop-/Admin-Kompositionen werden weiterverwendet. Die bestehende Designsystem-Dokumentation bleibt erreichbar. Die öffentliche Navigation umfasst nur Startseite, Shop, Mitglied werden, Über uns und Warenkorb.
