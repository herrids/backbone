import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";
import { AppleMark } from "@/components/brand/wordmark";
import type { PageContent } from "@/lib/commerce/types";
export function SectionTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="club-section-heading">
      <div>
        <p className="eyebrow">
          <span className="brand-dot" />
          {eyebrow}
        </p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
export function MembershipBanner({ content }: { content: PageContent }) {
  return (
    <section className="club-membership-banner">
      <div className="membership-banner-art" aria-hidden="true">
        <AppleMark />
        <span>
          Zusammen
          <br />
          <em>wächst mehr.</em>
        </span>
        <Sprout size={34} />
      </div>
      <div>
        <p className="eyebrow">Cider Social Club · Fördermitgliedschaft</p>
        <h2>
          Die Wiese braucht uns.
          <br />
          <em>Und dich.</em>
        </h2>
        <p>{content.intro}</p>
        {content.benefits.length > 0 && (
          <ul>
            {content.benefits.slice(0, 3).map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        <Link className="primary-link" href="/mitglied-werden">
          Zum Cider Social Club <ArrowUpRight size={17} />
        </Link>
      </div>
    </section>
  );
}
