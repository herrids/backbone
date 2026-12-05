import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import type { ShopSettings } from "@/lib/commerce/types";
import { ThemeSwitcher } from "@/components/theme-switcher";
export function SiteFooter({
  settings,
  hasMembership,
}: {
  settings: ShopSettings;
  hasMembership: boolean;
}) {
  return (
    <footer className="club-footer">
      <div className="club-footer-top">
        <div>
          <Link href="/" aria-label="Zur Startseite">
            <Wordmark compact className="text-primary-foreground" />
          </Link>
        </div>
        <div className="footer-links">
          <p className="eyebrow">Entdecken</p>
          <Link href="/shop">
            Shop <ArrowUpRight size={15} />
          </Link>
          {hasMembership && (
            <Link href="/mitglied-werden">
              Mitgliedschaft <ArrowUpRight size={15} />
            </Link>
          )}
          <Link href="/ueber-uns">
            Über den Shop <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="footer-contact">
          <p className="eyebrow">Kontakt</p>
          {settings.operatorName && <p>{settings.operatorName}</p>}
          {settings.contactEmail ? (
            <a href={`mailto:${settings.contactEmail}`}>
              {settings.contactEmail}
            </a>
          ) : (
            <p>Kontaktinformationen folgen.</p>
          )}
        </div>
      </div>
      <div className="club-footer-bottom">
        <div>
          {[
            ["impressum", "Impressum"],
            ["datenschutz", "Datenschutz"],
            ["widerruf", "Widerruf"],
            ["versand", "Versand & Zahlung"],
            ["agb", "AGB"],
          ].map(([slug, label]) => (
            <Link key={slug} href={`/rechtliches/${slug}`}>
              {label}
            </Link>
          ))}
          <Link href="/design-system">Design System</Link>
        </div>
      </div>
      <div className="club-footer-meta">
        <span>Commerce</span>
        <div className="theme-preferences">
          <span>Darstellung</span>
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
}
