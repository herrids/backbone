import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { getPage, getLegal } from "@/lib/server/data";
import {
  PageEditor,
  LegalEditor,
} from "@/components/management/content-editor";
import { legalTitles } from "@/lib/commerce/defaults";
const pages: Record<string, string> = {
  home: "Startseite",
  about: "Über uns",
  membership: "Mitgliedschaft",
};
export default async function Content({
  searchParams,
}: {
  searchParams: Promise<{ bereich?: string }>;
}) {
  await requireAdmin();
  const section = (await searchParams).bereich || "home";
  const page = Object.hasOwn(pages, section) ? section : null;
  const legal = Object.hasOwn(legalTitles, section) ? section : null;
  return (
    <>
      <header className="manage-heading">
        <p className="eyebrow">Mapplwein · Texte und Bilder</p>
        <h1>Inhalte & Bilder</h1>
        <p>Texte, häufige Fragen und Bilder ohne Codeänderung pflegen.</p>
      </header>
      <nav className="manage-tabs" aria-label="Inhaltsbereiche">
        {Object.entries({ ...pages, ...legalTitles }).map(([key, label]) => (
          <Link
            key={key}
            href={`/admin/inhalte?bereich=${key}`}
            aria-current={section === key ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      {page ? (
        <PageEditor key={page} pageKey={page} content={await getPage(page)} />
      ) : legal ? (
        <LegalEditor key={legal} slug={legal} content={await getLegal(legal)} />
      ) : (
        <p>Bitte einen Bereich auswählen.</p>
      )}
    </>
  );
}
