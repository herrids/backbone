import { SiteShell } from "@/components/design-system/site-shell";
import { componentDocs } from "@/lib/component-docs";
import { navigation, type NavigationGroup } from "@/lib/navigation";

const documentationNavigation: NavigationGroup[] = [
  {
    label: "Dokumentation",
    items: [
      { title: "Überblick", href: "/design-system/docs", icon: "overview" },
    ],
  },
  ...navigation.slice(1).map((group) => ({
    label: group.label,
    items: componentDocs
      .filter((doc) => doc.category === group.label)
      .map((doc) => ({
        title: doc.title,
        href: `/design-system/docs/${doc.slug}`,
        icon:
          group.items.find(
            (item) =>
              item.href ===
              `/design-system#${doc.slug === "produktkarten" ? "produkte" : doc.slug}`,
          )?.icon ?? "overview",
      })),
  })),
];

export const metadata = {
  description:
    "Die digitale Designsprache von Mappl: Grundlagen, Komponenten und Bausteine für unseren eigenen Shop und seine Verwaltung.",
  title: {
    default: "Designsystem · Mappl",
    template: "%s · Mappl Designsystem",
  },
};

export default function DesignSystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteShell documentationNavigation={documentationNavigation}>
      {children}
    </SiteShell>
  );
}
