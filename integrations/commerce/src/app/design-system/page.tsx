import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Sprout,
  Heart,
  ShoppingBag,
  Sun,
  Truck,
  Leaf,
  Package,
  Recycle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CommerceMark, Wordmark } from "@/components/brand/wordmark";
import { SectionHeading } from "@/components/design-system/section-heading";
import { ComponentPreview } from "@/components/design-system/component-preview";
import { FormDemo } from "@/components/design-system/form-demo";
import { ProductCard } from "@/components/shop/product-card";
import { MembershipCard } from "@/components/shop/membership-card";
import { ProductOptionsDemo } from "@/components/shop/product-options";
import {
  AdminOverviewDemo,
  InventoryDemo,
  OrdersDemo,
  CustomersDemo,
} from "@/components/design-system/admin-demo";
import { componentDocs } from "@/lib/component-docs";
import { colors, products, memberships } from "@/lib/design-system";

const docCode = (slug: string) =>
  componentDocs.find((doc) => doc.slug === slug)?.code ?? "";

export default function DesignSystemPage() {
  return (
    <div className="overview-page">
      <section id="ueberblick" className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="brand-dot" /> DESIGNSYSTEM
          </p>
          <h1>
            Commerce
          </h1>
          <p className="hero-description">
            Komponenten für Shop, Checkout und Verwaltung.
          </p>
          <div className="hero-actions">
            <Link href="#produkte" className="primary-link">
              Komponenten entdecken
              <ArrowUpRight size={17} />
            </Link>
            <Link href="/design-system/docs" className="text-link">
              Dokumentation
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-built">
            <span>Gebaut auf</span>
            <span className="next-symbol">N</span>
            <span>Next.js</span>
            <i />
            <span className="shad-symbol">╱╱</span>
            <span>shadcn/ui</span>
          </div>
        </div>
        <div className="hero-visual commerce-design-visual" aria-hidden="true">
          <CommerceMark />
        </div>
      </section>
      <section id="marke" className="section brand-section">
        <div className="intro-heading">
          <div>
            <p className="eyebrow">
              <span>01</span> EINE GEMEINSAME SPRACHE
            </p>
            <h2>
              Von der Haltung
              <br />
              bis zum letzten Button.
            </h2>
          </div>
          <p>
            Farben, Typografie und Bedienelemente bilden die gemeinsame Basis für den Shop und seine Verwaltung.
          </p>
        </div>
        <figure className="brand-logo-panel">
          <Wordmark />
          <figcaption>
            Wortmarke für Shop und Verwaltung.
          </figcaption>
        </figure>
        <div className="overview-grid">
          <Link href="#farben" className="overview-card">
            <div className="overview-card-art color-art">
              <span />
              <span />
              <span />
              <span />
            </div>
            <span className="card-kicker">DAS FUNDAMENT</span>
            <h3>
              Unsere Grundlagen
              <ArrowUpRight size={19} />
            </h3>
            <p>Farben, Schriften und ein gutes Bauchgefühl.</p>
          </Link>
          <Link href="#buttons" className="overview-card">
            <div className="overview-card-art button-art">
              <span>
                Mitglied werden
                <ArrowUpRight size={15} />
              </span>
              <span>
                <Heart size={17} />
              </span>
            </div>
            <span className="card-kicker">DIE KLEINEN DINGE</span>
            <h3>
              Unsere Komponenten
              <ArrowUpRight size={19} />
            </h3>
            <p>Vertraute Bausteine. Ein eigener Charakter.</p>
          </Link>
          <Link href="#produkte" className="overview-card">
            <div className="overview-card-art shop-art">
              <ShoppingBag size={43} strokeWidth={1.2} />
              <CommerceMark />
              <span>mit Herz.</span>
            </div>
            <span className="card-kicker">BEREIT FÜR DEN SHOP</span>
            <h3>
              Unsere Shop-Bausteine
              <ArrowUpRight size={19} />
            </h3>
            <p>Von Lieblingsstücken bis Mitgliedschaften.</p>
          </Link>
        </div>
      </section>
      <section id="farben" className="section">
        <SectionHeading
          number="02"
          eyebrow="FARBEN"
          title="Farbpalette"
          description="Sechs Farben für Flächen, Text und Aktionen."
          doc="farben"
        />
        <div className="palette-grid">
          {colors.map((color) => (
            <div className="swatch" key={color.token}>
              <div
                className={`swatch-color ${color.light ? "light-type" : "dark-type"}`}
                style={{ background: color.hex }}
              >
                <span>Aa</span>
                <span className="swatch-token">{color.token}</span>
              </div>
              <div className="swatch-info">
                <h3>{color.name}</h3>
                <span>{color.hex}</span>
                <p>{color.role}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="section-footnote">
          <span className="tiny-dot" />
          Weißgrau bildet den Hintergrund. Dunkelblau kennzeichnet zentrale Aktionen. Rosé und Sand heben Hinweise hervor.
        </p>
      </section>
      <section id="typografie" className="section">
        <SectionHeading
          number="03"
          eyebrow="TYPOGRAFIE"
          title="Mit Charakter. Gut zu lesen."
          description="Markante Headlines, feine Serif-Akzente und eine klare Schrift für den Alltag."
          doc="typografie"
        />
        <div className="type-grid">
          <div className="type-specimen serif-specimen">
            <div className="specimen-top">
              <span>FRAUNCES</span>
              <Badge variant="outline">Headlines</Badge>
            </div>
            <div className="specimen-aa">
              Aa<span>✳</span>
            </div>
            <p>
              Produkte und
              <br />
              <em>Mitgliedschaften.</em>
            </p>
            <div className="specimen-bottom">
              <span>Display · Soft & Wonky</span>
              <span>750</span>
            </div>
          </div>
          <div className="type-specimen sans-specimen">
            <div className="specimen-top">
              <span>DM SANS</span>
              <Badge variant="outline">Text & Interface</Badge>
            </div>
            <div className="specimen-aa">Aa</div>
            <p>
              Für alle, die lieber
              <br />
              gemeinsam wachsen.
            </p>
            <div className="specimen-bottom">
              <span>Regular · Medium · Bold</span>
              <span>400 — 700</span>
            </div>
          </div>
        </div>
        <div className="display-specimen">
          <div>
            <span className="eyebrow">
              DM SERIF DISPLAY · AKZENTSCHRIFT · 400
            </span>
            <p className="brand-display">
              Handwerk <span>im Glas.</span>
            </p>
          </div>
          <p>
            Feine Serifen. Ein ruhiger Gegenpol.
            <br />
            Für kurze Statements, Stempel und die besonderen Momente.
          </p>
        </div>
        <div className="type-scale">
          <span>
            H1 <strong>Gutes wächst.</strong>
            <small>72 / 0.98</small>
          </span>
          <span>
            H2 <strong>Zusammen mehr.</strong>
            <small>40 / 1.1</small>
          </span>
          <span>
            BODY <strong>Produkte und Mitgliedschaften.</strong>
            <small>15 / 1.7</small>
          </span>
          <span>
            LABEL <strong>FÜR DIE WIESE</strong>
            <small>10 / 1.5</small>
          </span>
        </div>
      </section>
      <section id="gestaltung" className="section">
        <SectionHeading
          number="04"
          eyebrow="ICONS & GESTALTUNG"
          title="Kleine Zeichen. Klare Haltung."
          description="Klare Icons für die Bedienung. Kleine Illustrationen mit Charakter für die Marke."
          doc="gestaltung"
        />
        <div className="icon-panel">
          {[
            { Icon: Sprout, name: "Wachstum" },
            { Icon: Heart, name: "Gemeinschaft" },
            { Icon: ShoppingBag, name: "Shop" },
            { Icon: Sun, name: "Natur" },
            { Icon: Truck, name: "Versand" },
            { Icon: Leaf, name: "Nachhaltigkeit" },
            { Icon: Recycle, name: "Kreislauf" },
            { Icon: Package, name: "Merch" },
          ].map(({ Icon, name }) => (
            <div key={name}>
              <Icon size={26} strokeWidth={1.4} />
              <span>{name}</span>
            </div>
          ))}
        </div>
        <div className="design-notes">
          <span>
            <i className="radius-example" />8 px Ecken
          </span>
          <span>
            <i className="spacing-example" />4 px Abstandsraster
          </span>
          <span>
            <i className="stroke-example" />
            1,5 px Icon-Linie
          </span>
          <span>
            <i className="focus-example" />
            Sichtbarer Tastaturfokus
          </span>
        </div>
        <div className="brand-details">
          <div className="brand-illustration" aria-hidden="true">
            <CommerceMark />
            <span className="brand-display">
              Commerce
            </span>
          </div>
          <div>
            <h3>Kleine Motive. Gute Laune.</h3>
            <p>
              Einfarbige Symbole unterstützen die Beschriftung von Funktionen und Aktionen.
            </p>
          </div>
        </div>
      </section>
      <section id="buttons" className="section">
        <SectionHeading
          number="05"
          eyebrow="BUTTONS"
          title="Ein guter nächster Schritt."
          description="Klare Hierarchie. Freundliche Ansprache. Eine Aktion, die verständlich bleibt."
          doc="buttons"
        />
        <ComponentPreview label="Buttons" code={docCode("buttons")}>
          <div className="button-showcase">
            <div>
              <Button>
                Mitglied werden
                <ArrowUpRight size={16} />
              </Button>
              <span>Primary</span>
            </div>
            <div>
              <Button variant="outline">Mehr erfahren</Button>
              <span>Outline</span>
            </div>
            <div>
              <Button variant="secondary">
                Produkte ansehen
                <Sprout size={16} />
              </Button>
              <span>Secondary</span>
            </div>
            <div>
              <Button variant="ghost">
                Weiterlesen
                <ArrowRight size={16} />
              </Button>
              <span>Ghost</span>
            </div>
            <div>
              <Button disabled>Nicht verfügbar</Button>
              <span>Disabled</span>
            </div>
          </div>
        </ComponentPreview>
        <div className="button-sizes">
          <span className="eyebrow">DREI GRÖSSEN</span>
          <Button size="sm" variant="outline">
            Klein
          </Button>
          <Button variant="outline">Standard</Button>
          <Button size="lg" variant="outline">
            Groß
            <ArrowUpRight size={16} />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="Artikel zur Wunschliste hinzufügen"
          >
            <Heart size={18} />
          </Button>
        </div>
      </section>
      <section id="badges" className="section">
        <SectionHeading
          number="06"
          eyebrow="BADGES & HINWEISE"
          title="Das Wichtigste auf einen Blick."
          description="Kleine Labels für Herkunft, Verfügbarkeit und gute Nachrichten."
          doc="badges"
        />
        <ComponentPreview label="Badges" code={docCode("badges")}>
          <div className="badge-showcase">
            <Badge>
              <Sprout size={12} />
              Neu im Sortiment
            </Badge>
            <Badge className="badge-rose">Lieblingsstück</Badge>
            <Badge variant="secondary">
              <Leaf size={12} />
              Beispielartikel
            </Badge>
            <Badge variant="outline">Mitgliedschaft</Badge>
            <Badge className="badge-available">
              <span />
              Verfügbar
            </Badge>
            <Badge variant="outline" className="text-muted-foreground">
              Ausverkauft
            </Badge>
          </div>
          <div className="notice">
            <Sprout size={21} strokeWidth={1.5} />
            <div>
              <strong>Versandinformationen</strong>
              <p>Lieferoptionen und Kosten siehst du vor der Bestellung.</p>
            </div>
          </div>
        </ComponentPreview>
      </section>
      <section id="formulare" className="section">
        <SectionHeading
          number="07"
          eyebrow="FORMULARE"
          title="Einfach ins Gespräch kommen."
          description="Deutliche Labels, hilfreiche Hinweise und verständliche Fehlerzustände."
          doc="formulare"
        />
        <ComponentPreview label="Formulare" code={docCode("formulare")}>
          <FormDemo />
        </ComponentPreview>
      </section>
      <section id="akkordeon" className="section">
        <SectionHeading
          number="08"
          eyebrow="AKKORDEON"
          title="Noch eine kleine Frage?"
          description="Informationen erst dann zeigen, wenn sie gebraucht werden."
          doc="akkordeon"
        />
        <ComponentPreview label="Akkordeon" code={docCode("akkordeon")}>
          <Accordion className="faq-accordion">
            <AccordionItem value="verein">
              <AccordionTrigger>Was gehört zum Shop?</AccordionTrigger>
              <AccordionContent>
                Der Shop bietet einen Produktkatalog, einen Warenkorb und eine Bestellverwaltung.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="system">
              <AccordionTrigger>
                Wie nutze ich dieses Designsystem?
              </AccordionTrigger>
              <AccordionContent>
                Beginne mit den Farben und der Typografie. Die Komponenten
                kannst du direkt aus dem Projekt importieren. In der
                Dokumentation findest du Beispiele, Props und Hinweise zur
                Verwendung.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shop">
              <AccordionTrigger>
                Kann ich hier schon etwas bestellen?
              </AccordionTrigger>
              <AccordionContent>
                Diese Seite ist ein Designsystem und zeigt beispielhafte
                Produkte und Mitgliedschaften. Bestellungen, Zahlungen und
                Mitgliedsanträge sind noch nicht angebunden.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </ComponentPreview>
      </section>
      <section id="produkte" className="section">
        <SectionHeading
          number="09"
          eyebrow="PRODUKTKARTEN"
          title="Lieblingsstücke mit Wurzeln."
          description="Für das, was wir gerne tragen. Und das, was wir gerne weitergeben."
          doc="produktkarten"
        />
        <ComponentPreview label="Produktkarten" code={docCode("produktkarten")}>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </ComponentPreview>
        <p className="section-footnote">
          Illustrative Produkte und Preise · Keine verbindlichen Angebote
        </p>
      </section>
      <section id="mitgliedschaften" className="section">
        <SectionHeading
          number="10"
          eyebrow="MITGLIEDSCHAFTEN"
          title="Eine gute Sache. Ein gutes Wir."
          description="Ein eigener Baustein für Menschen, die mehr als ein Lieblingsstück mitnehmen möchten."
          doc="mitgliedschaften"
        />
        <ComponentPreview
          label="Mitgliedschaftskarten"
          code={docCode("mitgliedschaften")}
        >
          <div className="membership-grid">
            {memberships.map((plan) => (
              <MembershipCard key={plan.id} plan={plan} />
            ))}
          </div>
        </ComponentPreview>
        <p className="section-footnote">
          Beispielhafte Mitgliedschaftsmodelle · Beiträge und Leistungen vor
          Konditionen vor Veröffentlichung prüfen
        </p>
      </section>
      <section id="produktoptionen" className="section">
        <SectionHeading
          number="11"
          eyebrow="PRODUKTOPTIONEN"
          title="Passt zu dir."
          description="Bausteine für Größen und Mengen — mit Auswahl-, Fokus- und Disabled-Zuständen."
          doc="produktoptionen"
        />
        <ComponentPreview
          label="Produktoptionen"
          code={docCode("produktoptionen")}
        >
          <ProductOptionsDemo />
        </ComponentPreview>
      </section>
      <section id="verwaltung" className="section">
        <SectionHeading
          number="12"
          eyebrow="SHOPVERWALTUNG"
          title="Hinter den Lieblingsstücken."
          description="Unser eigener Shop. Unsere Werkzeuge. Kennzahlen, die den Alltag übersichtlich machen."
          doc="verwaltung"
        />
        <ComponentPreview
          label="Verwaltungskennzahlen"
          code={docCode("verwaltung")}
        >
          <AdminOverviewDemo />
        </ComponentPreview>
      </section>
      <section id="bestaende" className="section">
        <SectionHeading
          number="13"
          eyebrow="BESTÄNDE"
          title="Wissen, was noch da ist."
          description="Bestände pro Variante verwalten, Engpässe erkennen und reservierte Mengen im Blick behalten."
          doc="bestaende"
        />
        <ComponentPreview
          label="Bestandsverwaltung"
          code={docCode("bestaende")}
        >
          <InventoryDemo />
        </ComponentPreview>
      </section>
      <section id="bestellungen" className="section">
        <SectionHeading
          number="14"
          eyebrow="BESTELLUNGEN"
          title="Vom Kauf bis zur Haustür."
          description="Käufe durchsuchen, Zahlungs- und Versandstatus unterscheiden und jede Bestellung im Detail ansehen."
          doc="bestellungen"
        />
        <ComponentPreview
          label="Bestellverwaltung"
          code={docCode("bestellungen")}
        >
          <OrdersDemo />
        </ComponentPreview>
      </section>
      <section id="kunden" className="section">
        <SectionHeading
          number="15"
          eyebrow="KUND:INNEN"
          title="Menschen hinter den Käufen."
          description="Kontaktdaten, Bestellanzahl und bezahlter Einkaufswert in einer durchsuchbaren Übersicht."
          doc="kunden"
        />
        <ComponentPreview label="Kundenübersicht" code={docCode("kunden")}>
          <CustomersDemo />
        </ComponentPreview>
      </section>
      <section className="closing-panel">
        <div>
          <p className="eyebrow">DAS IST ERST DER ANFANG.</p>
          <h2>
            Lasst uns etwas
            <br />
            <em>wachsen lassen.</em>
          </h2>
          <Link href="/design-system/docs" className="closing-link">
            Mit dem Designsystem loslegen
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="closing-mark">
          <CommerceMark />
          <span>Commerce</span>
        </div>
      </section>
    </div>
  );
}
