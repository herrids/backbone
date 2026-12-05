import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SectionHeading({
  number,
  eyebrow,
  title,
  description,
  doc,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
  doc?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">
          <span>{number}</span> {eyebrow}
        </p>
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {doc && (
        <Link href={`/design-system/docs/${doc}`} className="text-link">
          Dokumentation
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}
