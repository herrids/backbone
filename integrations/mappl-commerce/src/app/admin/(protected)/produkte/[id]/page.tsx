import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { ProductEditor } from "@/components/management/product-editor";
import { ProductDeleteForm } from "@/components/management/product-delete-form";
export default async function ProductEdit({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ gespeichert?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const p =
    id === "neu"
      ? undefined
      : await db().product.findUnique({
          where: { id },
          include: { variants: { where: { active: true } } },
        });
  if (id !== "neu" && !p) notFound();
  const product = p
    ? { ...p, variants: p.variants.map((v) => ({ ...v })) }
    : undefined;
  return (
    <>
      <header className="manage-heading">
        <Link href="/admin/produkte" className="text-link">
          ← Alle Produkte
        </Link>
        <h1>{p ? p.name : "Neues Angebot"}</h1>
        <p>Produkt, Bilder, Varianten und Veröffentlichung an einem Ort.</p>
      </header>
      <ProductEditor
        product={product}
        initialSuccess={(await searchParams).gespeichert === "1"}
      />
      {p && <ProductDeleteForm id={p.id} name={p.name} />}
    </>
  );
}
