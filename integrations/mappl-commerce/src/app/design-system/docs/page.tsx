import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";
import { componentDocs } from "@/lib/component-docs";
export const metadata = { title: "Dokumentation" };
export default function DocsPage() {
  return (
    <div className="docs-page">
      <p className="eyebrow">DAS HANDBUCH · V1.0</p>
      <h1>
        Gute Grundlagen.
        <br />
        <em>Für alles, was wächst.</em>
      </h1>
      <p className="docs-lead">
        Die Designsprache von Mappl als wiederverwendbare Next.js-Komponenten.
        Hier findest du Imports, Beispiele, Props und Hinweise für den Aufbau
        unseres eigenen Shops – vom Produkt bis zur Verwaltung.
      </p>
      <aside className="notice">
        <Sprout size={22} />
        <div>
          <strong>Ein Designsystem mit Wurzeln.</strong>
          <p>
            Die Oberfläche ist eine Komponentenbibliothek. Produkte, Preise und
            Mitgliedschaften und Verwaltungsdaten sind illustrative Beispiele.
          </p>
        </div>
      </aside>
      <div className="docs-start">
        <h2>Los geht’s.</h2>
        <pre>
          <code>{`npm ci
npm run dev

# Produktionsbuild
npm run build
npm run start`}</code>
        </pre>
        <p>
          Next.js App Router · TypeScript · Tailwind CSS 4 · shadcn/ui mit Base
          UI. Die Komponenten liegen direkt im Projekt und können angepasst
          werden.
        </p>
      </div>
      {["Grundlagen", "Komponenten", "Shop-Bausteine", "Shopverwaltung"].map(
        (category) => (
          <section key={category}>
            <h2 className="docs-category">{category}</h2>
            <div className="docs-grid">
              {componentDocs
                .filter((doc) => doc.category === category)
                .map((doc) => (
                  <Link
                    href={`/design-system/docs/${doc.slug}`}
                    key={doc.slug}
                    className="docs-card"
                  >
                    <h3>
                      {doc.title}
                      <ArrowUpRight size={17} />
                    </h3>
                    <p>{doc.description}</p>
                  </Link>
                ))}
            </div>
          </section>
        ),
      )}
      <section className="doc-section">
        <h2>Die Basis erweitern.</h2>
        <p>
          Weitere shadcn-Komponenten lassen sich über die projektweite
          Konfiguration ergänzen. Das semantische Theme wird automatisch
          übernommen; zusätzliche Markengestaltung gehört in die jeweilige
          Komponente oder in globals.css.
        </p>
        <pre className="docs-code">
          <code>npx shadcn@latest add dialog</code>
        </pre>
      </section>
      <section className="doc-section">
        <h2>Quellen & Lizenzen.</h2>
        <p>
          Die technischen Grundlagen folgen der{" "}
          <a
            className="underline"
            href="https://ui.shadcn.com/docs/installation/next"
            target="_blank"
            rel="noreferrer"
          >
            offiziellen shadcn/ui-Dokumentation
          </a>{" "}
          und der{" "}
          <a
            className="underline"
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noreferrer"
          >
            Next.js-Dokumentation
          </a>
          . Schriftlizenzen, Bildquelle und Gestaltungsdateien sind im
          Repository dokumentiert.
        </p>
      </section>
    </div>
  );
}
