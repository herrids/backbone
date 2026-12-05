"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  FileText,
  Settings,
  ArrowUpRight,
} from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import { LogoutButton } from "./login-form";
const links = [
  { href: "/admin", label: "Übersicht", icon: LayoutDashboard },
  { href: "/admin/produkte", label: "Produkte & Bestand", icon: Package },
  { href: "/admin/bestellungen", label: "Bestellungen", icon: ShoppingBag },
  { href: "/admin/mitglieder", label: "Mitgliedschaften", icon: Users },
  { href: "/admin/inhalte", label: "Inhalte & Bilder", icon: FileText },
  { href: "/admin/einstellungen", label: "Einstellungen", icon: Settings },
];
export function AdminNav() {
  const path = usePathname();
  return (
    <aside className="manage-sidebar">
      <Link href="/admin" aria-label="Zur Verwaltungsübersicht">
        <Wordmark compact />
      </Link>
      <p className="eyebrow">Vereinsverwaltung</p>
      <nav aria-label="Verwaltung">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={
              path === l.href ||
              (l.href !== "/admin" && path.startsWith(l.href))
                ? "page"
                : undefined
            }
          >
            <l.icon size={17} />
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="manage-sidebar-bottom">
        <Link href="/" className="text-link">
          Website öffnen <ArrowUpRight size={15} />
        </Link>
        <LogoutButton />
      </div>
    </aside>
  );
}
