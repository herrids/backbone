"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  LayoutGrid,
  Sprout,
  Palette,
  Type,
  Shapes,
  MousePointer2,
  Tag,
  TextCursorInput,
  ListCollapse,
  ShoppingBag,
  Heart,
  SlidersHorizontal,
  BookOpen,
  Menu,
  X,
  ArrowLeft,
  ChevronRight,
  ChartNoAxesCombined,
  Package,
  ClipboardList,
  Users,
} from "lucide-react";
import { Wordmark, AppleMark } from "@/components/brand/wordmark";
import { navigation, type NavigationGroup } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/theme-switcher";

const icons = {
  overview: LayoutGrid,
  brand: Sprout,
  colors: Palette,
  type: Type,
  icons: Shapes,
  button: MousePointer2,
  badge: Tag,
  form: TextCursorInput,
  accordion: ListCollapse,
  product: ShoppingBag,
  membership: Heart,
  options: SlidersHorizontal,
  dashboard: ChartNoAxesCombined,
  inventory: Package,
  orders: ClipboardList,
  customers: Users,
};

export function SiteShell({
  children,
  documentationNavigation,
}: {
  children: React.ReactNode;
  documentationNavigation: readonly NavigationGroup[];
}) {
  const pathname = usePathname();
  const isDocumentation =
    pathname === "/design-system/docs" ||
    pathname.startsWith("/design-system/docs/");
  const sidebarNavigation = isDocumentation
    ? documentationNavigation
    : navigation;
  const [active, setActive] = useState("/design-system");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (pathname !== "/design-system") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            setActive(
              entry.target.id === "ueberblick"
                ? "/design-system"
                : `/design-system#${entry.target.id}`,
            );
      },
      { rootMargin: "-10% 0px -65% 0px" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menu = document.querySelector<HTMLButtonElement>(
      ".mobile-bar > button",
    );
    document.querySelector<HTMLAnchorElement>("#site-sidebar nav a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menu?.focus();
      }
      if (event.key === "Tab") {
        const links = Array.from(
          document.querySelectorAll<HTMLElement>(
            "#site-sidebar a:not(.sidebar-logo)",
          ),
        );
        const targets = menu ? [menu, ...links] : links;
        const first = targets[0];
        const last = targets.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const media = window.matchMedia("(max-width: 700px)");
    const onResize = () => {
      if (!media.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onResize);
    };
  }, [open]);
  return (
    <>
      <a href="#main-content" className="skip-link">
        Zum Inhalt springen
      </a>
      <div className="mobile-bar">
        <Link href="/design-system" aria-label="Mappl Designsystem">
          <Wordmark compact />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="site-sidebar"
          aria-label={open ? "Navigation schließen" : "Navigation öffnen"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <button
          className="nav-overlay"
          tabIndex={-1}
          aria-label="Navigation schließen"
          onClick={() => setOpen(false)}
        />
      )}
      <aside id="site-sidebar" className={cn("sidebar", open && "is-open")}>
        <Link
          href="/design-system"
          className="sidebar-logo"
          aria-label="Mappl Designsystem Startseite"
          onClick={() => {
            setOpen(false);
            setActive("/design-system");
          }}
        >
          <Wordmark />
        </Link>
        <div className="sidebar-system">
          DESIGNSYSTEM <span>1.0</span>
        </div>
        <nav
          aria-label={
            isDocumentation
              ? "Dokumentation Navigation"
              : "Designsystem Navigation"
          }
        >
          {sidebarNavigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map((item) => {
                const Icon = icons[item.icon];
                const selected = isDocumentation
                  ? pathname === item.href
                  : pathname === "/design-system" && active === item.href;
                return (
                  <Link
                    className={cn("nav-link", selected && "active")}
                    key={item.href}
                    href={item.href}
                    aria-current={
                      selected
                        ? isDocumentation
                          ? "page"
                          : "location"
                        : undefined
                    }
                    onClick={() => {
                      setActive(item.href);
                      setOpen(false);
                    }}
                  >
                    <Icon size={16} strokeWidth={1.6} />
                    {item.title}
                    {item.href === "/design-system#mitgliedschaften" && (
                      <span className="nav-dot" />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <AppleMark />
            <p>
              Für die Wiese.
              <br />
              Fürs Wir.
            </p>
            <span>Mit Wurzeln in Bad Camberg.</span>
          </div>
          <Link
            href={isDocumentation ? "/design-system" : "/design-system/docs"}
            className="nav-link"
            onClick={() => setOpen(false)}
          >
            {isDocumentation ? <ArrowLeft size={16} /> : <BookOpen size={16} />}
            {isDocumentation ? "Zur Übersicht" : "Dokumentation"}
            <ArrowUpRight size={14} className="ml-auto" />
          </Link>
        </div>
      </aside>
      <div className="main-shell" inert={open || undefined}>
        <header className="topbar">
          <div className="breadcrumb">
            <span>Designsystem</span>
            <ChevronRight size={12} />
            <span>{isDocumentation ? "Dokumentation" : "Überblick"}</span>
          </div>
          <div className="topbar-right">
            <ThemeSwitcher />
            <span className="version-status">
              <i />
              Version 1.0
            </span>
            <span className="topbar-divider" />
            <Link
              href={isDocumentation ? "/design-system" : "/design-system/docs"}
            >
              {isDocumentation ? (
                <>
                  <ArrowLeft size={14} />
                  Zur Übersicht
                </>
              ) : (
                <>
                  Zur Dokumentation
                  <ArrowUpRight size={14} />
                </>
              )}
            </Link>
          </div>
        </header>
        <main id="main-content">{children}</main>
        <footer className="site-footer">
          <Wordmark compact />
          <p>Streuobst. Zusammenhalt. Hessische Lebensart.</p>
          <span>Mappl Designsystem · v1.0</span>
        </footer>
      </div>
    </>
  );
}
