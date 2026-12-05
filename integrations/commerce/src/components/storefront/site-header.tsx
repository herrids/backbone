"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag, ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import { useCart } from "./cart-provider";
const links = [
  ["/", "Startseite"],
  ["/shop", "Shop"],
  ["/mitglied-werden", "Mitgliedschaft"],
  ["/ueber-uns", "Über den Shop"],
];
export function SiteHeader({ hasMembership }: { hasMembership: boolean }) {
  const navigation = links.filter(
    ([href]) => hasMembership || href !== "/mitglied-werden",
  );
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { lines } = useCart();
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  return (
    <header className="club-header">
      <div className="club-header-inner">
        <Link
          href="/"
          aria-label="Commerce · Startseite"
          className="club-brand"
        >
          <Wordmark compact />
        </Link>
        <nav aria-label="Hauptnavigation" className="club-desktop-nav">
          {navigation.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {label}
              {href === "/mitglied-werden" && <ArrowUpRight size={13} />}
            </Link>
          ))}
        </nav>
        <div className="club-header-actions">
          <Link
            href="/warenkorb"
            className="club-cart"
            aria-label={`Warenkorb, ${count} Artikel`}
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="cart-label">Warenkorb</span>
            <span className="cart-count">{count}</span>
          </Link>
          <button
            className="club-menu-toggle"
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="club-mobile-nav"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="club-mobile-nav"
          className="club-mobile-nav"
          aria-label="Mobile Navigation"
        >
          {navigation.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
