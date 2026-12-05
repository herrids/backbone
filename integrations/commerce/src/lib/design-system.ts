import type { Product } from "@/components/shop/product-card";
import type { MembershipPlan } from "@/components/shop/membership-card";

export const colors = [
  {
    name: "Dunkelblau",
    hex: "#243D54",
    token: "--primary",
    role: "Aktionen",
    light: true,
  },
  {
    name: "Weißgrau",
    hex: "#F7F9FB",
    token: "--background",
    role: "Hintergrund",
    light: false,
  },
  {
    name: "Rosé",
    hex: "#C9AAB5",
    token: "--brand-rose",
    role: "Akzente",
    light: false,
  },
  {
    name: "Sand",
    hex: "#E9DAB9",
    token: "--brand-yellow",
    role: "Hinweise",
    light: false,
  },
  {
    name: "Blaugrau",
    hex: "#E6EDF3",
    token: "--secondary",
    role: "Flächen",
    light: false,
  },
  {
    name: "Schiefer",
    hex: "#222C36",
    token: "--foreground",
    role: "Text",
    light: true,
  },
] as const;

export const products: Product[] = [
  {
    id: "shirt",
    name: "T-Shirt",
    category: "Bekleidung",
    description: "Beispielartikel in den Größen XS bis XL.",
    price: 2900,
    image: "",
    imageAlt: "",
    tone: "cream",
  },
  {
    id: "tote",
    name: "Stoffbeutel",
    category: "Accessoires",
    description: "Beispielartikel in Einheitsgröße.",
    price: 1600,
    image: "",
    imageAlt: "",
    tone: "sage",
  },
  {
    id: "cap",
    name: "Kappe",
    category: "Accessoires",
    description: "Verstellbarer Beispielartikel.",
    price: 2400,
    image: "",
    imageAlt: "",
    tone: "orange",
  },
];
export const memberships: MembershipPlan[] = [
  {
    id: "membership",
    name: "Fördermitgliedschaft",
    description: "Beispiel für einen regelmäßigen Förderbeitrag.",
    annualFee: 0,
    benefits: ["Projekt unterstützen", "Regelmäßige Informationen erhalten"],
    featured: true,
    badge: "Fördermitgliedschaft · Beispiel",
  },
];
