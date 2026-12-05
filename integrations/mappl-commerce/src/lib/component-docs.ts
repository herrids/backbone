import { adminComponentDocs } from "@/lib/admin-component-docs";

export type DocProp = {
  name: string;
  type: string;
  default: string;
  description: string;
};
export type ComponentDoc = {
  slug: string;
  title: string;
  category: string;
  description: string;
  source: string;
  code: string;
  props: DocProp[];
  rules: string[];
};

export const componentDocs: ComponentDoc[] = [
  ...adminComponentDocs,
  {
    slug: "farben",
    title: "Farben",
    category: "Grundlagen",
    description:
      "Sechs natürliche Grundfarben: Moosgrün, Papiercreme, Feigenrosa, Gerstengelb, Wiesennebel und Tiefmoos. Alle UI-Farben werden über semantische CSS-Variablen gesteuert.",
    source: "src/app/globals.css",
    code: '/* Semantische Tokens in globals.css */\n:root {\n  --primary: #525E3B;\n  --primary-foreground: #F8F6EF;\n  --background: #F8F6EF;\n  --foreground: #373F27;\n  --secondary: #E9ECDD;\n  --brand-rose: #C79AAB;\n  --brand-rose-strong: #84485F;\n  --brand-yellow: #E7D4A2;\n  --accent: #E7D4A2;\n}\n\n/* Verwendung mit Tailwind */\n<div className="bg-primary text-primary-foreground">Fürs Wir.</div>\n<div className="bg-secondary text-secondary-foreground">Von der Wiese.</div>\n<div className="bg-brand-rose text-foreground">Mit Herz.</div>\n<div className="bg-brand-yellow text-foreground">Ein bisschen Sonne.</div>',
    props: [
      {
        name: "--primary",
        type: "CSS color",
        default: "#525E3B",
        description: "Moosgrün: primäre Aktionen und Markenflächen.",
      },
      {
        name: "--background",
        type: "CSS color",
        default: "#F8F6EF",
        description: "Papiercreme: Seitenhintergrund.",
      },
      {
        name: "--foreground",
        type: "CSS color",
        default: "#373F27",
        description: "Tiefmoos: Fließtexte.",
      },
      {
        name: "--brand-rose",
        type: "CSS color",
        default: "#C79AAB",
        description:
          "Feigenrosa: dekorative Akzente und Badges mit Tiefmoos als Schriftfarbe.",
      },
      {
        name: "--brand-rose-strong",
        type: "CSS color",
        default: "#84485F",
        description: "Dunkles Feigenrosa für gut lesbare Schrift auf Creme.",
      },
      {
        name: "--brand-yellow / --accent",
        type: "CSS color",
        default: "#E7D4A2",
        description: "Gerstengelb: Stempel, Hinweise und hervorgehobene Flächen mit dunkler Schrift.",
      },
      {
        name: "--secondary",
        type: "CSS color",
        default: "#E9ECDD",
        description: "Wiesennebel: sekundäre Flächen.",
      },
      {
        name: "--destructive",
        type: "CSS color",
        default: "#A52D23",
        description: "Fehlertexte und Fehlerränder.",
      },
    ],
    rules: [
      "Moosgrün und Creme bilden die Hauptkombination. Feigenrosa setzt Akzente, Gerstengelb wärmt Stempel und Hinweise; Wiesennebel gliedert Nebenflächen.",
      "Information nie ausschließlich über eine Farbe vermitteln: zusätzlich Text, Icon oder Statuslabel nutzen.",
      "Moosgrün auf Creme und Creme auf Moosgrün sind für normalen Text vorgesehen. Auf Rosa und Gelb Tiefmoos verwenden. Rosa Text auf Creme nutzt ausschließlich --brand-rose-strong (#84485F).",
      "Die Oberfläche ist bewusst ein helles Markenthema. Ein Dark Mode ist kein Bestandteil dieser Version.",
    ],
  },
  {
    slug: "typografie",
    title: "Typografie",
    category: "Grundlagen",
    description:
      "Fraunces trägt die Headlines. DM Serif Display setzt feine Serif-Akzente. DM Sans macht die Bedienung leicht; DM Mono ordnet Labels und technische Details.",
    source: "src/app/layout.tsx",
    code: '<h1 className="font-heading text-7xl leading-none text-primary">\n  Gutes wächst mit <em>uns.</em>\n</h1>\n<p className="brand-display text-4xl text-primary">Handwerk im Glas.</p>\n<p className="font-sans text-base leading-relaxed">\n  Für unsere Wiesen und unsere Gemeinschaft.\n</p>\n<span className="font-mono text-xs tracking-widest">FÜR DIE WIESE</span>',
    props: [
      {
        name: "font-heading",
        type: "font family",
        default: "Fraunces · 750",
        description:
          "Headlines und Überschriften; aufrechtes Displaygewicht 750.",
      },
      {
        name: "brand-display / font-display",
        type: "font family",
        default: "DM Serif Display · 400",
        description:
          "Kurze Statements und Akzente; Regular 400 und Italic 400. brand-display setzt Familie, Gewicht und Laufweite.",
      },
      {
        name: "font-sans",
        type: "font family",
        default: "DM Sans",
        description: "Fließtext, Buttons, Formulare; variable Schrift.",
      },
      {
        name: "font-mono",
        type: "font family",
        default: "DM Mono",
        description: "Labels, Tokens und Code; 400 und 500.",
      },
      {
        name: "--display-size",
        type: "responsive length",
        default: "clamp(58px, 6.1vw, 100px)",
        description: "Displaygröße der Übersicht.",
      },
      {
        name: "--heading-size",
        type: "responsive length",
        default: "clamp(30px, 3vw, 44px)",
        description: "Große Abschnittsüberschrift.",
      },
    ],
    rules: [
      "Pro Seite nur eine H1. Die Hierarchie H1 → H2 → H3 beibehalten.",
      "Kursive Serifenschrift betont einzelne Worte und kurze Gedanken.",
      "Fraunces für Headlines einsetzen, DM Serif Display für kurze Akzente und kursive Hervorhebungen. Fließtexte und Bedienelemente bleiben in DM Sans.",
      "Die lokale Fraunces-Datei ist auf Gewicht 750, optische Größe 72, SOFT 80 und WONK 1 festgelegt. Keine synthetischen Kursiven oder weiteren Gewichte verwenden.",
      "Schriften liegen lokal im Projekt und werden über next/font/local eingebunden. Es gibt keine Schriftanfragen an Google beim Seitenaufruf.",
    ],
  },
  {
    slug: "gestaltung",
    title: "Icons & Gestaltung",
    category: "Grundlagen",
    description:
      "Feine Lucide-Linien und ein 4-px-Raster halten die Oberfläche ruhig. Runde Aktionen, kleine Stempel und einfarbige Illustrationen ergänzen den Charakter der Vereinsmotive.",
    source: "src/app/globals.css",
    code: 'import { Sprout, ShoppingBag } from "lucide-react";\nimport { CiderGlass } from "@/components/brand/cider-glass";\n\n<Sprout size={24} strokeWidth={1.5} aria-hidden="true" />\n<button type="button" aria-label="Warenkorb öffnen">\n  <ShoppingBag size={20} strokeWidth={1.5} />\n</button>\n\n// Dekorative Markenillustration, kein funktionales Icon\n<CiderGlass className="text-primary" />',
    props: [
      {
        name: "strokeWidth",
        type: "number",
        default: "1.5",
        description:
          "Standard-Linienstärke für funktionale Lucide-Icons. Markenillustrationen haben eine eigene kräftigere Linie.",
      },
      {
        name: "size",
        type: "number",
        default: "16–28",
        description: "16–20 px in Aktionen, 24–28 px in Infobereichen.",
      },
      {
        name: "--radius",
        type: "length",
        default: "8px",
        description:
          "Grundradius für Flächen. Aktionen sind pillenförmig, Inputs bleiben bei 5–6 px.",
      },
      {
        name: "spacing",
        type: "length",
        default: "4px Raster",
        description: "Abstände bevorzugt 4, 8, 12, 16, 24, 32, 48 px.",
      },
    ],
    rules: [
      "Icons ergänzen lesbare Beschriftungen. Icon-Buttons benötigen einen zugänglichen Namen.",
      "Dekorative SVGs mit aria-hidden ausblenden. Lucide-Icons sind standardmäßig dekorativ.",
      "Tastaturfokus und prefers-reduced-motion respektieren.",
      "Keine schweren Schatten; Flächen und dünne Linien schaffen Struktur. Primäre Aktionen erhalten einen kleinen, harten Druckversatz statt eines weichen Schattens.",
      "Markenillustrationen wie CiderGlass einfarbig in Grün oder Creme einsetzen, mit begleitendem Text und genügend Freiraum. Sie ersetzen keine funktionalen Icons.",
      "Leichte Drehungen nur für dekorative Stempel und einzelne Schriftakzente verwenden. Bedienelemente und längere Texte bleiben gerade.",
    ],
  },
  {
    slug: "marke",
    title: "Logo & Markenzeichen",
    category: "Grundlagen",
    description:
      "Das bereitgestellte Mapplwein-Logo in Moosgrün, auf dunklen Flächen in Creme. Die SVG-Formen bleiben unverändert; das separate Apfelzeichen ist ein dekoratives Gestaltungselement.",
    source: "src/components/brand/wordmark.tsx",
    code: 'import { Wordmark, AppleMark } from "@/components/brand/wordmark";\n\n<Wordmark />\n<Wordmark compact />\n<div className="bg-primary p-8">\n  <Wordmark className="text-primary-foreground" />\n</div>\n<AppleMark className="text-brand-rose" />',
    props: [
      {
        name: "compact",
        type: "boolean",
        default: "false",
        description:
          "Kleinere Darstellung des vollständigen Logos, etwa für mobile Navigation und Footer. Es wird nichts abgeschnitten.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description:
          "Zusätzliche Klassen; text-primary-foreground färbt das Logo auf dunklen Flächen in Papiercreme ein.",
      },
    ],
    rules: [
      "Das schwarze Original bleibt unter public/brand/mapplwein-logo.svg unverändert erhalten. Eine CSS-Maske übernimmt seine Formen und färbt die Darstellung über currentColor ein.",
      "Das vollständige Logo im Seitenverhältnis 1006 : 313 mit Freiraum platzieren. Moosgrün auf hellen Flächen, Papiercreme auf Moosgrün. Nicht verzerren oder einzelne Bestandteile entfernen.",
      "compact ändert nur die Darstellungsgröße. Die Standardfarbe ist text-primary; className kann sie etwa mit text-primary-foreground überschreiben.",
      "AppleMark ist ein separates, dekoratives Apfelzeichen aus dem Designentwurf und kein Bestandteil des gelieferten Logos. Bei alleiniger Verwendung in einem Link den Link beschriften.",
    ],
  },
  {
    slug: "buttons",
    title: "Button",
    category: "Komponenten",
    description:
      "Primäre und ergänzende Aktionen mit klarer Hierarchie. Die Basis ist die offizielle shadcn/ui-Button-Komponente auf Base UI.",
    source: "src/components/ui/button.tsx",
    code: 'import { Button } from "@/components/ui/button";\nimport { ArrowUpRight } from "lucide-react";\nimport Link from "next/link";\n\n<Button>Mitglied werden <ArrowUpRight /></Button>\n<Button variant="outline">Mehr erfahren</Button>\n<Button variant="secondary">Für die Wiese</Button>\n<Button variant="ghost" size="sm">Weiterlesen</Button>\n<Button disabled>Nicht verfügbar</Button>\n\n// Base UI nutzt render statt Radix asChild:\n<Button render={<Link href="/design-system/docs" />}>Dokumentation</Button>',
    props: [
      {
        name: "variant",
        type: "default | outline | secondary | ghost | destructive | link",
        default: "default",
        description: "Visuelle Hierarchie der Aktion.",
      },
      {
        name: "size",
        type: "default | xs | sm | lg | icon | icon-xs | icon-sm | icon-lg",
        default: "default",
        description: "Button- bzw. Icon-Größe.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Aktion sperren und aus Tastaturnavigation entfernen.",
      },
      {
        name: "render",
        type: "ReactElement",
        default: "—",
        description: "Komposition, z.B. mit einem Next.js-Link.",
      },
      {
        name: "onClick",
        type: "MouseEventHandler",
        default: "—",
        description: "Späterer Anschluss an eine Aktion.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description: "Ergänzende Klassen.",
      },
    ],
    rules: [
      "Pro Aktionsgruppe eine primäre Aktion bevorzugen.",
      "Für reine Navigation Link oder render mit Next.js-Link verwenden.",
      "Ein Icon-Button braucht aria-label. Ein begleitendes Icon kann dekorativ bleiben.",
      "Disabled nur verwenden, wenn eine Aktion nicht verfügbar ist. Einen verständlichen Hinweis in der Nähe anbieten.",
    ],
  },
  {
    slug: "badges",
    title: "Badge & Hinweise",
    category: "Komponenten",
    description:
      "Kompakte Labels für Herkunft und Produktstatus. Hinweise kombinieren ein Icon mit erklärendem Text.",
    source: "src/components/ui/badge.tsx",
    code: 'import { Badge } from "@/components/ui/badge";\nimport { Sprout } from "lucide-react";\n\n<Badge><Sprout />Neu auf der Wiese</Badge>\n<Badge variant="secondary">Aus dem Taunus</Badge>\n<Badge variant="outline">Mitgliedschaft</Badge>\n<Badge className="bg-brand-rose text-foreground">Lieblingsstück</Badge>\n\n// Statischer, redaktioneller Hinweis\n<aside className="notice">\n  <Sprout aria-hidden="true" />\n  <div><strong>Mit jedem Stück ein Stück Wiese.</strong>\n    <p>Dein Einkauf kann unsere Vereinsarbeit unterstützen.</p>\n  </div>\n</aside>',
    props: [
      {
        name: "variant",
        type: "default | secondary | outline | destructive | ghost | link",
        default: "default",
        description: "Semantische bzw. visuelle Variante.",
      },
      {
        name: "children",
        type: "ReactNode",
        default: "—",
        description: "Kurzes Statuslabel; optional mit Icon.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description: "Zum Beispiel Feigenrosa mit dunkler Schrift oder Gerstengelb als Hinweisfläche.",
      },
    ],
    rules: [
      "Badges kurz halten und nicht wie Buttons formulieren.",
      "Verfügbarkeit als Text darstellen; ein farbiger Punkt reicht nicht.",
      'Statische Hinweise benötigen keine Live-Region. Nur dynamische Statusmeldungen mit role="status" kennzeichnen.',
    ],
  },
  {
    slug: "formulare",
    title: "Formularbausteine",
    category: "Komponenten",
    description:
      "Input, Label, Checkbox, Select und RadioGroup aus shadcn/ui bilden die Basis. Die Übersicht zeigt bewusst auch einen sichtbaren Fehlerzustand.",
    source: "src/components/ui/input.tsx",
    code: 'import { Input } from "@/components/ui/input";\nimport { Label } from "@/components/ui/label";\nimport { Checkbox } from "@/components/ui/checkbox";\nimport { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";\n\n<Label htmlFor="email">E-Mail-Adresse</Label>\n<Input id="email" type="email" autoComplete="email"\n  aria-describedby="email-help" placeholder="du@beispiel.de" />\n<p id="email-help">Für Neuigkeiten von der Wiese.</p>\n\n<Checkbox id="news" />\n<Label htmlFor="news">Neuigkeiten erhalten</Label>\n\n<Select defaultValue="verein" items={{ verein: "Mitgliedschaft", merch: "Merchandise" }}>\n  <SelectTrigger aria-label="Interesse"><SelectValue /></SelectTrigger>\n  <SelectContent>\n    <SelectItem value="verein">Mitgliedschaft</SelectItem>\n    <SelectItem value="merch">Merchandise</SelectItem>\n  </SelectContent>\n</Select>',
    props: [
      {
        name: "Input: id / type / placeholder",
        type: "native input props",
        default: "type=text",
        description: "Native HTML-Attribute werden durchgereicht.",
      },
      {
        name: "Input: aria-invalid",
        type: "boolean",
        default: "false",
        description: "Fehlerzustand sichtbar und zugänglich machen.",
      },
      {
        name: "Input: aria-describedby",
        type: "string",
        default: "—",
        description: "ID eines Hilfe- oder Fehlertextes.",
      },
      {
        name: "Label: htmlFor",
        type: "string",
        default: "—",
        description: "ID des zugeordneten Eingabefelds.",
      },
      {
        name: "Checkbox: checked",
        type: "boolean | indeterminate",
        default: "—",
        description: "Kontrollierter Auswahlzustand.",
      },
      {
        name: "Checkbox: onCheckedChange",
        type: "(checked, eventDetails) => void",
        default: "—",
        description: "Base-UI-Callback für lokalen Zustand.",
      },
      {
        name: "Select: value / defaultValue",
        type: "unknown",
        default: "—",
        description: "Kontrollierter oder initialer Wert.",
      },
      {
        name: "Select: onValueChange",
        type: "(value, eventDetails) => void",
        default: "—",
        description: "Auswahl im umgebenden Client Component verwalten.",
      },
      {
        name: "RadioGroup: value / onValueChange",
        type: "string / callback",
        default: "—",
        description: "Alternative für eine sichtbare Einfachauswahl.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Für alle Eingabekomponenten unterstützt.",
      },
    ],
    rules: [
      "Jedes Feld braucht ein sichtbares Label. Platzhalter ersetzen kein Label.",
      "Fehlertexte über aria-describedby verknüpfen und aria-invalid setzen.",
      "FormDemo in components/design-system ist ein Vorschau-Beispiel und speichert keine Daten.",
      "Für spätere Formulare Validierung, Datenschutzhinweise und Submit-Verhalten separat ergänzen.",
      "Die entsprechenden Dateien label.tsx, checkbox.tsx, select.tsx und radio-group.tsx liegen neben input.tsx.",
    ],
  },
  {
    slug: "akkordeon",
    title: "Accordion",
    category: "Komponenten",
    description:
      "Informationen schrittweise aufklappen, ohne die Leseführung zu unterbrechen. Base UI übernimmt Tastaturbedienung und ARIA-Zustände.",
    source: "src/components/ui/accordion.tsx",
    code: 'import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";\n\n<Accordion>\n  <AccordionItem value="verein">\n    <AccordionTrigger>Wofür steht Mappl?</AccordionTrigger>\n    <AccordionContent>\n      Mappl Streuobst e.V. pflegt Streuobstwiesen rund um Bad Camberg. Mapplwein ist unsere Marke.\n    </AccordionContent>\n  </AccordionItem>\n</Accordion>',
    props: [
      {
        name: "Accordion: multiple",
        type: "boolean",
        default: "false (Base UI)",
        description: "Ob mehrere Panels gleichzeitig geöffnet sein können.",
      },
      {
        name: "Accordion: defaultValue",
        type: "unknown[]",
        default: "[]",
        description: "Initial geöffnete Item-Werte.",
      },
      {
        name: "Accordion: value / onValueChange",
        type: "unknown[] / callback",
        default: "—",
        description: "Kontrollierter Öffnungszustand.",
      },
      {
        name: "AccordionItem: value",
        type: "unknown",
        default: "—",
        description: "Eindeutiger, stabiler Wert des Panels.",
      },
      {
        name: "AccordionItem: disabled",
        type: "boolean",
        default: "false",
        description: "Deaktiviertes Panel.",
      },
    ],
    rules: [
      "Eine kurze Frage oder Themenüberschrift pro Trigger.",
      "Essentielle Informationen wie Preis und Vertragslaufzeit nicht ausschließlich im Akkordeon verstecken.",
      'Base UI verwendet Arrays für Werte, kein Radix-type="single".',
    ],
  },
  {
    slug: "produktkarten",
    title: "ProductCard",
    category: "Shop-Bausteine",
    description:
      "Eine ruhige Produktkarte mit Bild, Kategorie, Titel, Preis und optionalem Statuslabel. Preise werden in ganzen Euro-Cent übergeben.",
    source: "src/components/shop/product-card.tsx",
    code: '"use client";\nimport { ProductCard, type Product } from "@/components/shop/product-card";\n\nconst product: Product = {\n  id: "shirt", name: "Wiesen-Shirt", category: "Zum Anziehen",\n  description: "Natur / Moosgrün · XS–XL", price: 2900,\n  image: "/images/wiesen-shirt.svg",\n  imageAlt: "Naturfarbenes T-Shirt mit Mappl-Aufdruck",\n  tone: "cream", badge: "Für draußen gemacht", available: true,\n};\n\nexport function ProductExample() {\n  return <ProductCard product={product} />;\n  // Für den Shop später onSelect={(item) => ...} ergänzen.\n}',
    props: [
      {
        name: "product",
        type: "Product",
        default: "erforderlich",
        description: "Typisierter Datensatz. Siehe Beispiel.",
      },
      {
        name: "product.price",
        type: "number",
        default: "erforderlich",
        description: "Preis in ganzen Euro-Cent, z.B. 2900 = 29,00 €.",
      },
      {
        name: "product.image / imageAlt",
        type: "string",
        default: "erforderlich",
        description: "Lokaler Bildpfad und inhaltlicher Alternativtext.",
      },
      {
        name: "product.tone",
        type: "cream | sage | orange",
        default: "cream",
        description:
          "Bildhintergrund: cream = Papiercreme, sage = Wiesennebel, orange = Feigenrosa. Die gespeicherten Werte bleiben kompatibel.",
      },
      {
        name: "product.badge",
        type: "string",
        default: "—",
        description: "Optionaler redaktioneller Hinweis.",
      },
      {
        name: "product.available",
        type: "boolean",
        default: "true",
        description: "false zeigt Ausverkauft und sperrt die Aktion.",
      },
      {
        name: "onSelect",
        type: "(product: Product) => void",
        default: "—",
        description: "Ohne Callback ist die Produktaktion deaktiviert.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description: "Layout ergänzen.",
      },
    ],
    rules: [
      "Illustrative Produkte und Preise in lib/design-system.ts sind keine verbindlichen Angebote.",
      "Produktbilder im Raster mit vergleichbarer Größe und Bildkomposition anlegen.",
      "onSelect in einem Client Component anbinden. Keine Server-Funktion als normales Callback übergeben.",
      "Später Steuern, Versandhinweise und Produktvarianten aus dem echten Katalog ergänzen.",
    ],
  },
  {
    slug: "mitgliedschaften",
    title: "MembershipCard",
    category: "Shop-Bausteine",
    description:
      "Mitgliedschaften erhalten eine eigene Karte mit Jahresbeitrag, Vorteilen und optional hervorgehobener Variante.",
    source: "src/components/shop/membership-card.tsx",
    code: 'import { MembershipCard } from "@/components/shop/membership-card";\n\n<MembershipCard plan={{\n  id: "cider-social-club", name: "Cider Social Club",\n  description: "Fördermitgliedschaft bei Mappl Streuobst e.V. aus Bad Camberg.", annualFee: 0,\n  benefits: ["Streuobstwiesen erhalten", "Baumpflege unterstützen"],\n  featured: true, badge: "Fördermitgliedschaft · Beitrag folgt",\n}} />',
    props: [
      {
        name: "plan",
        type: "MembershipPlan",
        default: "erforderlich",
        description: "ID, Name, Beschreibung, Beitrag und Vorteile.",
      },
      {
        name: "plan.annualFee",
        type: "number",
        default: "erforderlich",
        description: "Jahresbeitrag in ganzen Euro-Cent.",
      },
      {
        name: "plan.benefits",
        type: "string[]",
        default: "erforderlich",
        description: "Kurze, eindeutige Vorteile.",
      },
      {
        name: "plan.featured",
        type: "boolean",
        default: "false",
        description: "Grüne Hervorhebung für ein Modell.",
      },
      {
        name: "plan.badge",
        type: "string",
        default: "—",
        description: "Optionales Statuslabel.",
      },
      {
        name: "onSelect",
        type: "(plan: MembershipPlan) => void",
        default: "—",
        description: "Ohne Callback ist Mitglied werden deaktiviert.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description: "Ergänzende Layoutklassen.",
      },
    ],
    rules: [
      "Beide gezeigten Mitgliedschaftsmodelle, Beiträge und Leistungen sind illustrative Beispieldaten.",
      "Vor Nutzung im echten Shop die Konditionen mit dem Verein abstimmen.",
      "Maximal ein Modell in einer Gruppe hervorheben.",
      "Ein Jahresbeitrag ist keine einmalige Produktzahlung. Laufzeit und Antragsbedingungen im späteren Ablauf ergänzen.",
    ],
  },
  {
    slug: "produktoptionen",
    title: "SizeSelector & QuantitySelector",
    category: "Shop-Bausteine",
    description:
      "Kontrollierte Auswahlbausteine für Größe und Menge. Nur der umgebende Client Component hält den Zustand.",
    source: "src/components/shop/product-options.tsx",
    code: '"use client";\nimport { useState } from "react";\nimport { SizeSelector, QuantitySelector } from "@/components/shop/product-options";\n\nexport function Options() {\n  const [size, setSize] = useState("M");\n  const [quantity, setQuantity] = useState(1);\n  return <>\n    <SizeSelector value={size} onValueChange={setSize}\n      name="shirt-size" unavailable={["XS"]} />\n    <QuantitySelector value={quantity} onValueChange={setQuantity}\n      min={1} max={10} id="shirt-quantity" />\n  </>;\n}',
    props: [
      {
        name: "SizeSelector: sizes",
        type: "readonly string[]",
        default: "[XS, S, M, L, XL]",
        description: "Verfügbare Größenlabels.",
      },
      {
        name: "SizeSelector: value / onValueChange",
        type: "string / (size: string) => void",
        default: "—",
        description: "Kontrollierte Auswahl.",
      },
      {
        name: "SizeSelector: unavailable",
        type: "readonly string[]",
        default: "[]",
        description: "Nicht auswählbare Größen.",
      },
      {
        name: "SizeSelector: name",
        type: "string",
        default: "size",
        description: "Radio-Gruppenname. Pro Produkt eindeutig halten.",
      },
      {
        name: "QuantitySelector: value",
        type: "number",
        default: "erforderlich",
        description: "Ganzzahliger Wert im Bereich min bis max.",
      },
      {
        name: "QuantitySelector: onValueChange",
        type: "(quantity: number) => void",
        default: "erforderlich",
        description: "Übernimmt begrenzte Mengenänderungen.",
      },
      {
        name: "QuantitySelector: min / max",
        type: "number",
        default: "1 / 10",
        description: "Inklusive Unter- und Obergrenze.",
      },
      {
        name: "QuantitySelector: id",
        type: "string",
        default: "quantity",
        description: "Eindeutige output-ID, z.B. für ein Label.",
      },
    ],
    rules: [
      "Wert und Callback zusammen übergeben. Die Bausteine verwalten keinen eigenen Produktzustand.",
      "Native Radio-Inputs ermöglichen Tastaturbedienung. Nicht verfügbare Größen sind disabled.",
      "Mengensteuerung sperrt Minus bzw. Plus an der Grenze. Der Aufrufer übergibt einen gültigen ganzzahligen Anfangswert.",
      "Bei mehreren Produkten eindeutige Radio-Namen und Mengen-IDs verwenden.",
    ],
  },
  {
    slug: "price",
    title: "Price",
    category: "Shop-Bausteine",
    description:
      "Einheitliche Währungsausgabe mit deutscher Formatierung, Euro-Symbol und optionalem Beitragsintervall.",
    source: "src/components/shop/price.tsx",
    code: 'import { Price } from "@/components/shop/price";\n\n<Price amount={2900} />\n<Price amount={6000} suffix="Jahr" />\n// 29,00 € bzw. 60,00 € / Jahr',
    props: [
      {
        name: "amount",
        type: "number",
        default: "erforderlich",
        description: "Nicht negative ganze Euro-Cent, z.B. 2900.",
      },
      {
        name: "suffix",
        type: "string",
        default: "—",
        description: "Optionales Intervall, z.B. Jahr.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description: "Zusätzliche Typografie- oder Layoutklassen.",
      },
    ],
    rules: [
      "Kein Fließkomma-Geld in Euro übergeben. Das Datenmodell verwendet Cent.",
      "Price formatiert nur. Die Komponente berechnet keine Steuern, Rabatte oder Zahlungsbeträge.",
      "Preisdaten vor der Anzeige im aufrufenden Datenmodell validieren.",
    ],
  },
  {
    slug: "card",
    title: "Card",
    category: "Komponenten",
    description:
      "Ein kompositionsfähiger Container aus shadcn/ui. ProductCard und MembershipCard bauen auf diesem Baustein auf.",
    source: "src/components/ui/card.tsx",
    code: 'import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";\n\n<Card>\n  <CardHeader>\n    <CardTitle>Fürs Wir.</CardTitle>\n    <CardDescription>Zusammen wächst mehr.</CardDescription>\n  </CardHeader>\n  <CardContent>Inhalt der Karte</CardContent>\n  <CardFooter>Ergänzende Information</CardFooter>\n</Card>',
    props: [
      {
        name: "size",
        type: "default | sm",
        default: "default",
        description: "Abstände des Containers.",
      },
      {
        name: "children",
        type: "ReactNode",
        default: "—",
        description: "Header, Content, Footer oder eigene Komposition.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description: "Markengestaltung und Layoutklassen.",
      },
    ],
    rules: [
      "CardTitle rendert einen div. Bei eigenständigen Inhaltskarten eine echte Überschrift wie h3 verwenden.",
      "Nicht jedes Textstück benötigt eine Karte. Für redaktionelle Abschnitte offene Flächen bevorzugen.",
      "HTML-div-Attribute werden an die jeweiligen Teile weitergegeben.",
    ],
  },
  {
    slug: "tabs",
    title: "Tabs & ComponentPreview",
    category: "Komponenten",
    description:
      "Tabs wechseln zwischen verwandten Ansichten. ComponentPreview kombiniert diese Basis mit Vorschau, Code und Kopierfunktion.",
    source: "src/components/design-system/component-preview.tsx",
    code: 'import { ComponentPreview } from "@/components/design-system/component-preview";\nimport { Button } from "@/components/ui/button";\n\n<ComponentPreview label="Button" code={\'<Button>Für die Wiese</Button>\'}>\n  <Button>Für die Wiese</Button>\n</ComponentPreview>\n\n// Für eigene Tab-Gruppen:\nimport { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";',
    props: [
      {
        name: "ComponentPreview: label",
        type: "string",
        default: "erforderlich",
        description: "Zugänglicher Name der Vorschaugruppe.",
      },
      {
        name: "ComponentPreview: code",
        type: "string",
        default: "erforderlich",
        description: "Code als Klartext.",
      },
      {
        name: "ComponentPreview: children",
        type: "ReactNode",
        default: "erforderlich",
        description: "Gerenderte Vorschau.",
      },
      {
        name: "Tabs: defaultValue / value",
        type: "unknown",
        default: "—",
        description: "Initiale oder kontrollierte aktive Ansicht.",
      },
      {
        name: "TabsTrigger / TabsContent: value",
        type: "unknown",
        default: "erforderlich",
        description: "Verknüpft Trigger und Panel.",
      },
      {
        name: "TabsList: variant",
        type: "default | line",
        default: "default",
        description: "Gestaltung der Tab-Leiste.",
      },
    ],
    rules: [
      "Einen eindeutigen aria-label pro TabsList vergeben.",
      "Pfeiltasten und Fokusverhalten übernimmt Base UI.",
      "Die Kopierfunktion nutzt die Browser-Zwischenablage. Bei verweigertem Zugriff wird eine Statusmeldung ausgegeben.",
      "Die Tabs-Primitiven liegen unter components/ui/tabs.tsx.",
    ],
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    category: "Komponenten",
    description:
      "Kurze Zusatzinformationen für fokussierbare Bedienelemente. Für seltene kompakte Aktionen, nicht für notwendige Produktinformationen.",
    source: "src/components/ui/tooltip.tsx",
    code: 'import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";\nimport { Button } from "@/components/ui/button";\nimport { Heart } from "lucide-react";\n\n<TooltipProvider>\n  <Tooltip>\n    <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Merken" />}>\n      <Heart />\n    </TooltipTrigger>\n    <TooltipContent>Für später merken</TooltipContent>\n  </Tooltip>\n</TooltipProvider>',
    props: [
      {
        name: "TooltipProvider: delay",
        type: "number",
        default: "0",
        description: "Verzögerung für die Tooltip-Gruppe.",
      },
      {
        name: "TooltipTrigger: render",
        type: "ReactElement",
        default: "—",
        description: "Komposition mit einem fokussierbaren Auslöser.",
      },
      {
        name: "TooltipContent: side",
        type: "top | right | bottom | left",
        default: "top",
        description: "Position des Hinweises.",
      },
      {
        name: "TooltipContent: sideOffset",
        type: "number",
        default: "4",
        description: "Abstand zum Auslöser in Pixeln.",
      },
    ],
    rules: [
      "Die App stellt TooltipProvider zentral im Root Layout bereit. Im Beispiel ist er für eigenständige Verwendung enthalten.",
      "Tooltip ersetzt niemals aria-label oder eine sichtbare Beschriftung.",
      "Auf Touchgeräten müssen wesentliche Informationen ohne Tooltip zugänglich bleiben.",
    ],
  },
  {
    slug: "separator",
    title: "Separator",
    category: "Komponenten",
    description:
      "Eine feine Linie für visuell zusammengehörige Inhaltsgruppen.",
    source: "src/components/ui/separator.tsx",
    code: 'import { Separator } from "@/components/ui/separator";\n\n<Separator />\n<div className="flex h-8 items-center gap-4">\n  <span>Next.js</span>\n  <Separator orientation="vertical" />\n  <span>shadcn/ui</span>\n</div>',
    props: [
      {
        name: "orientation",
        type: "horizontal | vertical",
        default: "horizontal",
        description: "Ausrichtung der Linie.",
      },
      {
        name: "className",
        type: "string",
        default: "—",
        description:
          "Abstände und Größe. Vertikale Linien brauchen eine definierte Höhe des Containers.",
      },
    ],
    rules: [
      "Eine Linie ergänzt Abstände und Hierarchie. Sie ersetzt keine Überschrift.",
      "Zurückhaltend einsetzen, um die redaktionelle Gestaltung nicht zu zerschneiden.",
    ],
  },
];
