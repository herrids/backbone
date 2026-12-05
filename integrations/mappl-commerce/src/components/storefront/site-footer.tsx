import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AppleMark, Wordmark } from "@/components/brand/wordmark";
import type { ShopSettings } from "@/lib/commerce/types";
import { ThemeSwitcher } from "@/components/theme-switcher";
export function SiteFooter({ settings }: { settings: ShopSettings }) {
  return (
    <footer className="club-footer">
      <div className="club-footer-top">
        <div>
          <AppleMark />
          <h2>
            Für die Wiese.
            <br />
            <em>Für den Taunus.</em>
          </h2>
          <p>Apfelwein und Streuobst aus Bad Camberg.</p>
        </div>
        <div className="footer-links">
          <p className="eyebrow">Entdecken</p>
          <Link href="/shop">
            Mapplwein-Shop <ArrowUpRight size={15} />
          </Link>
          <Link href="/mitglied-werden">
            Cider Social Club <ArrowUpRight size={15} />
          </Link>
          <Link href="/ueber-uns">
            Der Verein <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="footer-contact">
          <p className="eyebrow">Mappl Streuobst e.V.</p>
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
        <Link href="/" aria-label="Zur Startseite">
          <Wordmark compact className="text-primary-foreground" />
        </Link>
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
        <span>Mapplwein · Bad Camberg im Taunus</span>
        <div className="theme-preferences">
          <span>Darstellung</span>
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
}
