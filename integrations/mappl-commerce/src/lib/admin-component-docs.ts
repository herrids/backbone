import type { ComponentDoc } from "@/lib/component-docs";

export const adminComponentDocs: ComponentDoc[] = [
  {
    slug: "verwaltung",
    title: "Kennzahlen & Status",
    category: "Shopverwaltung",
    description:
      "Kompakte Kennzahlen und einheitliche Statusanzeigen für unseren eigenen Shop. DM Sans und tabellarische Ziffern halten die Verwaltung gut lesbar.",
    source: "src/components/admin/stat-card.tsx",
    code: `import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { Price } from "@/components/shop/price";

<StatCard label="Bezahlt" value={<Price amount={8680} />}
  note="Nach Erstattungen · inkl. Versand" />
<StatusBadge status="paid" />
<StatusBadge status="low" />`,
    props: [
      {
        name: "StatCard: label",
        type: "string",
        default: "erforderlich",
        description: "Kurzer, eindeutiger Name der Kennzahl.",
      },
      {
        name: "StatCard: value",
        type: "ReactNode",
        default: "erforderlich",
        description: "Zahl, formatierter Preis oder andere Kennzahl.",
      },
      {
        name: "StatCard: note / icon",
        type: "string / ReactNode",
        default: "erforderlich / optional",
        description:
          "Zeitraum und Berechnungsgrundlage; optionales dekoratives Icon.",
      },
      {
        name: "StatusBadge: status",
        type: "OrderStatus | PaymentStatus | available | low | empty",
        default: "erforderlich",
        description:
          "Status aus components/admin/types.ts oder Lagerverfügbarkeit; immer mit Text und Farbe.",
      },
    ],
    rules: [
      "Kennzahlen aus derselben Datenquelle und demselben Zeitraum ableiten. In der Galerie beziehen sich alle Werte auf die Beispieldaten.",
      "Zahlungsstatus und Versandstatus separat führen: bezahlt bedeutet noch nicht versendet.",
      "StatusBadge liegt unter components/admin/status-badge.tsx. Statusfarben ergänzen immer ein sichtbares Label.",
      "Die Galerie zeigt UI-Komponenten. Datenbank, Admin-Anmeldung und Zahlungsanbindung sind noch nicht implementiert.",
    ],
  },
  {
    slug: "bestaende",
    title: "Bestandsverwaltung",
    category: "Shopverwaltung",
    description:
      "Eine durchsuchbare Variantentabelle mit Meldebestand, Reservierungen und editierbaren Beständen. Die Änderungen werden über einen Callback weitergegeben.",
    source: "src/components/admin/inventory-table.tsx",
    code: `"use client";
import { useState } from "react";
import { InventoryTable } from "@/components/admin/inventory-table";
import type { InventoryItem } from "@/components/admin/types";

export function Inventory({ initialItems }: { initialItems: InventoryItem[] }) {
  const [items, setItems] = useState(initialItems);
  return <InventoryTable items={items} onStockChange={(id, stock) => {
    setItems(current => current.map(item =>
      item.id === id ? { ...item, stock } : item));
  }} />;
}`,
    props: [
      {
        name: "items",
        type: "InventoryItem[]",
        default: "erforderlich",
        description:
          "ID, Name, Variante, SKU, physischer Bestand, Reservierungen und Meldebestand pro Variante.",
      },
      {
        name: "onStockChange",
        type: "(id: string, stock: number) => void",
        default: "—",
        description:
          "Gibt den neuen absoluten Bestand weiter. Ohne Callback ist Bearbeiten deaktiviert.",
      },
      {
        name: "stock / reserved",
        type: "integer",
        default: "erforderlich",
        description:
          "Nichtnegative ganze Stückzahlen; stock muss mindestens reserved entsprechen.",
      },
      {
        name: "lowStockThreshold",
        type: "integer",
        default: "erforderlich",
        description:
          "Nichtnegative Warnschwelle für verfügbare Stückzahlen, inklusive Grenzwert.",
      },
    ],
    rules: [
      "Verfügbar = physischer Bestand minus Reservierungen. Reservierte Artikel sind bereits im physischen Bestand enthalten.",
      "Die Eingabe akzeptiert nur ganze Zahlen ab der reservierten Menge. Bereitgestellte Daten müssen ebenfalls diese Bedingungen erfüllen.",
      "Der Nachbestellfilter zeigt auch ausverkaufte Varianten. Leere Suchergebnisse haben einen eigenen Zustand.",
      "Für den echten Shop Änderungen serverseitig autorisieren, validieren und atomar speichern. Reservierungen bei Käufen und Stornierungen dort verwalten.",
      "Die Galerie speichert Änderungen nur im React-State. Zurücksetzen oder Neuladen stellt die Beispieldaten wieder her.",
    ],
  },
  {
    slug: "bestellungen",
    title: "Bestellungen & Details",
    category: "Shopverwaltung",
    description:
      "Käufe mit getrenntem Zahlungs- und Versandstatus, Suche und Statusfilter. Die Detailansicht zeigt Kontakt, Lieferadresse, Positionen und Gesamtsumme.",
    source: "src/components/admin/orders-table.tsx",
    code: `"use client";
import { useState } from "react";
import { OrdersTable } from "@/components/admin/orders-table";
import { OrderDetail } from "@/components/admin/order-detail";
import type { Order } from "@/components/admin/types";

export function Orders({ orders }: { orders: Order[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = orders.find(order => order.id === selectedId);
  return <>
    <OrdersTable orders={orders} selectedId={selectedId ?? undefined}
      onSelect={order => setSelectedId(order.id)} />
    {selected && <OrderDetail order={selected}
      onClose={() => setSelectedId(null)} />}
  </>;
}`,
    props: [
      {
        name: "OrdersTable: orders",
        type: "Order[]",
        default: "erforderlich",
        description:
          "Bestellungen mit ISO-Datum, Kundendaten, Positionen, Versandkosten und Status.",
      },
      {
        name: "OrdersTable: onSelect / selectedId",
        type: "(order: Order) => void / string",
        default: "—",
        description:
          "Öffnet die Details und hebt optional die ausgewählte Zeile hervor.",
      },
      {
        name: "OrdersTable: detailId",
        type: "string",
        default: "—",
        description:
          "Optionale ID des Detailcontainers für aria-controls und aria-expanded; für jede Instanz eindeutig.",
      },
      {
        name: "OrderDetail: order",
        type: "Order",
        default: "erforderlich",
        description:
          "Ausgewählte Bestellung. Komponente in components/admin/order-detail.tsx.",
      },
      {
        name: "OrderDetail: onShip",
        type: "(id: string) => void",
        default: "—",
        description:
          "Versandaktion; nur bei offenen und bezahlten Bestellungen aktiviert.",
      },
      {
        name: "OrderDetail: onClose",
        type: "() => void",
        default: "—",
        description:
          "Optionaler Schließen-Button. Der Aufrufer verwaltet Auswahl und Fokus.",
      },
    ],
    rules: [
      "Beträge in ganzzahligen Eurocent übergeben. orderTotal summiert Menge × Stückpreis plus Versandkosten; alle Daten vorab validieren.",
      "Der Zahlungsstatus kommt im echten Shop aus serverseitig geprüften Zahlungsvorgängen. Ein Klick in der Oberfläche bestätigt keinen Zahlungseingang.",
      "onShip markiert in der Vorschau nur den Versandstatus. Es kauft kein Versandlabel, versendet keine E-Mail und verändert keine Lagerbestände.",
      "Bestandsänderungen, Versand und Stornierungen im späteren Backend transaktional und mit Berechtigungsprüfung verarbeiten.",
      "Der Aufrufer übernimmt asynchrone Speicherung, Lade- und Fehlerzustände. Ohne Callbacks bleiben Aktionen deaktiviert.",
    ],
  },
  {
    slug: "kunden",
    title: "Kundenübersicht",
    category: "Shopverwaltung",
    description:
      "Eine kompakte, durchsuchbare Kundentabelle mit Kontakt, Ort, Bestellanzahl und bezahltem Einkaufswert.",
    source: "src/components/admin/customers-table.tsx",
    code: `import { CustomersTable } from "@/components/admin/customers-table";

<CustomersTable customers={[{
  id: "lena", name: "Lena Beispiel", email: "lena@example.com",
  city: "Bad Camberg", orders: 2, totalSpent: 4990,
}]} />`,
    props: [
      {
        name: "customers",
        type: "Customer[]",
        default: "erforderlich",
        description:
          "ID, Name, E-Mail, Ort, Bestellanzahl und bezahlter Einkaufswert in Eurocent.",
      },
      {
        name: "orders",
        type: "integer",
        default: "erforderlich",
        description:
          "Anzahl aller Bestellungen inklusive stornierter Bestellungen.",
      },
      {
        name: "totalSpent",
        type: "integer Eurocent",
        default: "erforderlich",
        description:
          "Bezahlter Einkaufswert inklusive Versand nach Erstattungen; serverseitig aggregieren.",
      },
    ],
    rules: [
      "Die Suche berücksichtigt Name, E-Mail und Ort. Für leere Trefferlisten gibt es einen eigenen Zustand.",
      "Alle Kontaktdaten in der Galerie sind frei erfundene Beispiele mit example.com-Adressen.",
      "Kundendaten im späteren Shop nur für angemeldete und berechtigte Verwaltungsnutzer laden.",
    ],
  },
];
