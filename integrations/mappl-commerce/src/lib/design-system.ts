import type { Product } from "@/components/shop/product-card";
import type { MembershipPlan } from "@/components/shop/membership-card";
export const colors = [
  {
    name: "Moosgrün",
    hex: "#525E3B",
    token: "--primary",
    role: "Marke · Aktionen",
    light: true,
  },
  {
    name: "Papiercreme",
    hex: "#F8F6EF",
    token: "--background",
    role: "Flächen · Ruhe",
    light: false,
  },
  {
    name: "Feigenrosa",
    hex: "#C79AAB",
    token: "--brand-rose",
    role: "Akzente · Wärme",
    light: false,
  },
  {
    name: "Gerstengelb",
    hex: "#E7D4A2",
    token: "--brand-yellow",
    role: "Stempel · Hinweise",
    light: false,
  },
  {
    name: "Wiesennebel",
    hex: "#E9ECDD",
    token: "--secondary",
    role: "Hintergründe · Tiefe",
    light: false,
  },
  {
    name: "Tiefmoos",
    hex: "#373F27",
    token: "--foreground",
    role: "Text · Kontrast",
    light: true,
  },
] as const;
export const products: Product[] = [
  {
    id: "shirt",
    name: "Wiesen-Shirt",
    category: "Zum Anziehen",
    description: "Mapplwein-Merch · Natur / Moosgrün · XS–XL",
    price: 2900,
    image: "/images/wiesen-shirt.svg",
    imageAlt: "Naturfarbenes T-Shirt mit grünem Mappl-Aufdruck",
    tone: "cream",
    badge: "Für draußen gemacht",
  },
  {
    id: "tote",
    name: "Streuobst-Beutel",
    category: "Zum Mitnehmen",
    description: "Mapplwein-Merch · Natur / Feigenrosa · Einheitsgröße",
    price: 1600,
    image: "/images/streuobst-beutel.svg",
    imageAlt: "Stoffbeutel mit altrosa Apfel und Mappl-Aufdruck",
    tone: "sage",
  },
  {
    id: "cap",
    name: "Daheim-Cap",
    category: "Für jeden Tag",
    description: "Mapplwein-Merch · Moosgrün / Creme · Verstellbar",
    price: 2400,
    image: "/images/daheim-cap.svg",
    imageAlt: "Moosgrüne Kappe mit cremefarbener Mappl-Stickerei",
    tone: "orange",
    badge: "Lieblingsstück",
  },
];
export const memberships: MembershipPlan[] = [
  {
    id: "cider-social-club",
    name: "Cider Social Club",
    description:
      "Als Fördermitglied bei Mappl Streuobst e.V. die Streuobstwiesen rund um Bad Camberg unterstützen.",
    annualFee: 0,
    benefits: [
      "Streuobstwiesen im Taunus erhalten",
      "Baumpflege und Nachpflanzungen unterstützen",
      "Regionale Apfelweinkultur mittragen",
    ],
    featured: true,
    badge: "Fördermitgliedschaft · Beitrag folgt",
  },
];
