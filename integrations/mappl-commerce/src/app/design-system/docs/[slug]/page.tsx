import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, FileCode2 } from "lucide-react";
import { componentDocs } from "@/lib/component-docs";

export function generateStaticParams() {
  return componentDocs.map((doc) => ({ slug: doc.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = componentDocs.find((item) => item.slug === slug);
  return { title: doc?.title ?? "Nicht gefunden" };
}
export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = componentDocs.find((item) => item.slug === slug);
  if (!doc) notFound();
  return (
    <article className="docs-page">
      <Link className="docs-back" href="/design-system/docs">
        <ArrowLeft size={14} />
        Alle Komponenten
      </Link>
      <p className="eyebrow">{doc.category}</p>
      <h1>{doc.title}</h1>
      <p className="docs-lead">{doc.description}</p>
      <p className="doc-source">
        <FileCode2 size={14} />
        <code>{doc.source}</code>
      </p>
      <section className="doc-section">
        <h2>Verwendung</h2>
        <pre className="docs-code">
          <code>{doc.code}</code>
        </pre>
      </section>
      <section className="doc-section">
        <h2>API & Optionen</h2>
        <div className="table-wrapper">
          <table className="props-table">
            <thead>
              <tr>
                <th scope="col">Prop / Token</th>
                <th scope="col">Typ</th>
                <th scope="col">Standard</th>
                <th scope="col">Verwendung</th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((prop) => (
                <tr key={prop.name}>
                  <td>
                    <code>{prop.name}</code>
                  </td>
                  <td>{prop.type}</td>
                  <td>{prop.default}</td>
                  <td>{prop.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="doc-section">
        <h2>Gut zu wissen.</h2>
        <ul className="doc-rules">
          {doc.rules.map((rule) => (
            <li key={rule}>
              <Check size={16} />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="docs-related">
        <Link
          href={`/design-system#${({ produktkarten: "produkte", buttons: "buttons", badges: "badges", formulare: "formulare", akkordeon: "akkordeon", mitgliedschaften: "mitgliedschaften", produktoptionen: "produktoptionen", farben: "farben", typografie: "typografie", gestaltung: "gestaltung", marke: "marke", verwaltung: "verwaltung", bestaende: "bestaende", bestellungen: "bestellungen", kunden: "kunden" } as Record<string, string>)[slug] ?? "ueberblick"}`}
          className="text-link"
        >
          Zur Designsystem-Vorschau
          <ArrowUpRight size={15} />
        </Link>
        <Link href="/design-system/docs" className="text-link">
          Alle Komponenten
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
