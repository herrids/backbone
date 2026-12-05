# Site Backbone

Gemeinsame Basis für mehrere Websites. Das Studio dient zum Ausprobieren von Designsystemen, Seiteneinstellungen und optionalen Modulen. Der erste Stand läuft lokal und nutzt zwei Beispielwebsites.

## Starten

Node.js ab 22.12 und npm verwenden.

```sh
npm ci
npm run dev
npm run test
npm run build
```

## Designsysteme und Websites

1. Im Studio unter **Designsystem** auf **Neu** klicken und aus dem gewählten System eine eigene Variante anlegen.
2. Farben, Schriftfamilien, Abstände und Radien bearbeiten. Die Vorschau zeigt Änderungen sofort. **Speichern** übernimmt sie für alle Websites mit diesem Designsystem.
3. In der Kopfzeile eine Website wählen oder anlegen und das gewünschte System über **Website zuweisen** übernehmen.
4. Über **Website-Konfiguration exportieren** die zugewiesenen Tokens, Beispielinhalte und aktivierten Module als JSON speichern.

Das Studio speichert Einstellungen im Browser. Der Export eignet sich als Ausgangspunkt für die Integration in eine Website. Schriften werden über ihren CSS-Familiennamen referenziert. Die Website lädt ihre benötigten Webfonts selbst.

## Einbindung in eine Website

- `@site-backbone/core` enthält Typen für Website-Konfiguration, Inhalte und Designsysteme. `resolveDesignSystem(site, systems)` löst die Zuweisung auf. `designVariables(system)` liefert CSS Custom Properties wie `--site-accent` und `--site-font-heading`. Auf das Wurzelelement des jeweiligen Website-Layouts anwenden und in den eigenen Komponenten verwenden. Für unterschiedliche Layouts bleiben die Templates im jeweiligen Projekt.
- `@site-backbone/shop` definiert die Anbindung eines Katalogs und Produkttypen für physische Ware, Abos und Fördermitgliedschaften. Eine Shop-Website registriert den Adapter für ihren veröffentlichten Katalog und aktiviert `modules.shop`. Die vorhandenen Dienste der Website verantworten Preisberechnung, Checkout, Bestand und Bestellverwaltung. Bei Vereinsmitgliedschaften verwaltet deren Backend den Aufnahme- und Zahlungsstatus eigenständig.
- `apps/studio` nutzt beide Pakete mit lokalem Speicher und einem Beispielkatalog. Für den Einsatz in einer bestehenden Redaktion sind deren Login-, Inhalts- und Shop-Anbindungen die nächsten Integrationsschritte.

Beispiel für einen serverseitigen Einstiegspunkt in einer Shop-Website:

```ts
import { designVariables, enabledModules, resolveDesignSystem } from "@site-backbone/core";
import { shopModule } from "@site-backbone/shop";
import type { ShopBackend } from "@site-backbone/shop";

const theme = designVariables(resolveDesignSystem(siteConfig, designSystems));
const backend: ShopBackend = { listPublishedProducts: loadPublishedProducts };
const [shop] = enabledModules(siteConfig, [shopModule(backend)]);
```

Die Pakete liefern JavaScript und TypeScript-Deklarationen aus `dist`. Für externe Integrationen können getaggte Versionen über ein privates Paketregister verteilt werden. Ein späterer Update-Bereich in der Website-Verwaltung kann eine freigegebene Version auswählen und den Preview-Build des jeweiligen Website-Repositories anstoßen. Paketregister und Deployment-Automatisierung sind in diesem Stand noch offen.
