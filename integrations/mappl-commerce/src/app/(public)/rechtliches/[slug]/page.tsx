import { notFound } from "next/navigation";
import { getLegal } from "@/lib/server/data";
import { legalTitles } from "@/lib/commerce/defaults";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return { title: legalTitles[(await params).slug] || "Rechtliches" };
}
export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!Object.hasOwn(legalTitles, slug)) notFound();
  const p = await getLegal(slug);
  return (
    <article className="club-container club-page club-legal">
      <p className="eyebrow">Rechtliche Informationen</p>
      <h1>{p.title}</h1>
      {!p.approved && (
        <p className="club-notice">Noch nicht rechtlich freigegeben.</p>
      )}
      <div className="whitespace-pre-line">{p.body}</div>
      {p.version && <p className="detail-tax">Stand: {p.version}</p>}
    </article>
  );
}
