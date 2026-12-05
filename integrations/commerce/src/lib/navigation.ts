export const navigation = [
  {
    label: "Entdecken",
    items: [{ title: "Überblick", href: "/design-system", icon: "overview" }],
  },
  {
    label: "Grundlagen",
    items: [
      {
        title: "Marke & Haltung",
        href: "/design-system#marke",
        icon: "brand",
      },
      { title: "Farben", href: "/design-system#farben", icon: "colors" },
      { title: "Typografie", href: "/design-system#typografie", icon: "type" },
      {
        title: "Icons & Gestaltung",
        href: "/design-system#gestaltung",
        icon: "icons",
      },
    ],
  },
  {
    label: "Komponenten",
    items: [
      { title: "Buttons", href: "/design-system#buttons", icon: "button" },
      {
        title: "Badges & Hinweise",
        href: "/design-system#badges",
        icon: "badge",
      },
      { title: "Formulare", href: "/design-system#formulare", icon: "form" },
      {
        title: "Akkordeon",
        href: "/design-system#akkordeon",
        icon: "accordion",
      },
    ],
  },
  {
    label: "Shop-Bausteine",
    items: [
      {
        title: "Produktkarten",
        href: "/design-system#produkte",
        icon: "product",
      },
      {
        title: "Mitgliedschaften",
        href: "/design-system#mitgliedschaften",
        icon: "membership",
      },
      {
        title: "Produktoptionen",
        href: "/design-system#produktoptionen",
        icon: "options",
      },
    ],
  },
  {
    label: "Shopverwaltung",
    items: [
      {
        title: "Kennzahlen",
        href: "/design-system#verwaltung",
        icon: "dashboard",
      },
      {
        title: "Bestände",
        href: "/design-system#bestaende",
        icon: "inventory",
      },
      {
        title: "Bestellungen",
        href: "/design-system#bestellungen",
        icon: "orders",
      },
      {
        title: "Kund:innen",
        href: "/design-system#kunden",
        icon: "customers",
      },
    ],
  },
] as const;

export type NavigationGroup = {
  label: string;
  items: readonly {
    title: string;
    href: string;
    icon: (typeof navigation)[number]["items"][number]["icon"];
  }[];
};
