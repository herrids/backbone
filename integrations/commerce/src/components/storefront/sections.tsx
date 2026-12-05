import Link from "next/link";
import { CommerceMark } from "@/components/brand/wordmark";
import type { PageContent } from "@/lib/commerce/types";

export function SectionTitle({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="club-section-heading">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function MembershipBanner({ content }: { content: PageContent }) {
  return (
    <section className="club-membership-banner">
      <div className="membership-banner-art" aria-hidden="true">
        <CommerceMark />
      </div>
      <div>
        <h2>{content.sectionTitle || content.title}</h2>
        <p>{content.intro}</p>
        {content.benefits.length > 0 && (
          <ul>
            {content.benefits.slice(0, 3).map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        )}
        <Link className="primary-link" href="/mitglied-werden">
          Mitgliedschaft ansehen
        </Link>
      </div>
    </section>
  );
}
