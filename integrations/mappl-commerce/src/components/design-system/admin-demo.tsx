"use client";

import { useId, useRef, useState } from "react";
import {
  CircleDollarSign,
  ShoppingBag,
  Package,
  TriangleAlert,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/shop/price";
import { StatCard } from "@/components/admin/stat-card";
import { InventoryTable } from "@/components/admin/inventory-table";
import { OrdersTable } from "@/components/admin/orders-table";
import { OrderDetail } from "@/components/admin/order-detail";
import { CustomersTable } from "@/components/admin/customers-table";
import { orderTotal } from "@/components/admin/types";
import {
  demoInventory,
  demoOrders,
  demoCustomers,
} from "@/lib/admin-demo-data";

export function AdminOverviewDemo() {
  return (
    <div className="admin-stats">
      <StatCard
        label="Bezahlt"
        value={
          <Price
            amount={demoOrders
              .filter((order) => order.payment === "paid")
              .reduce((sum, order) => sum + orderTotal(order), 0)}
          />
        }
        note="Nach Erstattungen · inkl. Versand"
        icon={<CircleDollarSign size={18} />}
      />
      <StatCard
        label="Offene Bestellungen"
        value={demoOrders.filter((order) => order.status === "open").length}
        note="Davon 1 bezahlt und bereit zum Packen"
        icon={<ShoppingBag size={18} />}
      />
      <StatCard
        label="Verfügbare Artikel"
        value={demoInventory.reduce(
          (sum, item) => sum + item.stock - item.reserved,
          0,
        )}
        note="Über alle Produktvarianten"
        icon={<Package size={18} />}
      />
      <StatCard
        label="Nachbestellen"
        value={
          demoInventory.filter(
            (item) => item.stock - item.reserved <= item.lowStockThreshold,
          ).length
        }
        note="Varianten unter dem Meldebestand"
        icon={<TriangleAlert size={18} />}
      />
    </div>
  );
}

export function InventoryDemo() {
  const [items, setItems] = useState(demoInventory);
  const [resetKey, setResetKey] = useState(0);
  return (
    <div className="admin-demo">
      <InventoryTable
        key={resetKey}
        items={items}
        onStockChange={(id, stock) =>
          setItems((current) =>
            current.map((item) => (item.id === id ? { ...item, stock } : item)),
          )
        }
      />
      <DemoNote
        onReset={() => {
          setItems(demoInventory);
          setResetKey((key) => key + 1);
        }}
      />
    </div>
  );
}

export function OrdersDemo() {
  const [orders, setOrders] = useState(demoOrders);
  const [selectedId, setSelectedId] = useState<string | null>("1042");
  const [message, setMessage] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const detail = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const detailId = useId();
  const selected = orders.find((order) => order.id === selectedId);
  return (
    <div className="admin-demo">
      <OrdersTable
        key={resetKey}
        orders={orders}
        selectedId={selectedId ?? undefined}
        detailId={detailId}
        onSelect={(order) => {
          trigger.current = document.activeElement as HTMLElement;
          setSelectedId(order.id);
          setMessage(`Bestellung ${order.number} geöffnet.`);
          requestAnimationFrame(() => {
            detail.current?.focus();
          });
        }}
      />
      <div ref={detail} tabIndex={-1} id={detailId}>
        {selected && (
          <OrderDetail
            order={selected}
            onClose={() => {
              setSelectedId(null);
              setMessage("Bestelldetails geschlossen.");
              trigger.current?.focus();
            }}
            onShip={(id) => {
              setOrders((current) =>
                current.map((order) =>
                  order.id === id &&
                  order.status === "open" &&
                  order.payment === "paid"
                    ? { ...order, status: "shipped" }
                    : order,
                ),
              );
              setMessage(
                `Bestellung ${selected.number} als versendet markiert.`,
              );
            }}
          />
        )}
      </div>
      <span role="status" className="sr-only">
        {message}
      </span>
      <DemoNote
        onReset={() => {
          setOrders(demoOrders);
          setResetKey((key) => key + 1);
          trigger.current = null;
          setSelectedId("1042");
          setMessage("Bestellbeispiele zurückgesetzt.");
        }}
      />
    </div>
  );
}

export function CustomersDemo() {
  return <CustomersTable customers={demoCustomers} />;
}

function DemoNote({ onReset }: { onReset: () => void }) {
  return (
    <div className="admin-demo-note">
      <p>
        Interaktive Beispieldaten · Änderungen gelten nur in dieser Vorschau.
      </p>
      <Button variant="ghost" size="sm" onClick={onReset}>
        <RotateCcw size={14} />
        Zurücksetzen
      </Button>
    </div>
  );
}
