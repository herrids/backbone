"use client";

import { useState } from "react";
import { ArrowUpRight, Search, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Price } from "@/components/shop/price";
import { StatusBadge } from "./status-badge";
import { orderTotal, type Order } from "./types";

const date = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Berlin",
});

export function OrdersTable({
  orders,
  onSelect,
  selectedId,
  detailId,
}: {
  orders: Order[];
  onSelect?: (order: Order) => void;
  selectedId?: string;
  detailId?: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const visible = orders.filter(
    (order) =>
      `${order.number} ${order.customer.name} ${order.customer.email}`
        .toLocaleLowerCase("de")
        .includes(query.toLocaleLowerCase("de")) &&
      (filter === "all" || order.status === filter),
  );
  return (
    <div className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Bestellungen</h3>
          <p>Vom ersten Kauf bis zum gepackten Paket.</p>
        </div>
        <span className="admin-count">{orders.length} Bestellungen</span>
      </div>
      <div className="admin-toolbar">
        <label className="admin-search">
          <span className="sr-only">Bestellungen durchsuchen</span>
          <Search size={16} />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Bestellnummer, Name oder E-Mail …"
          />
        </label>
        <label className="admin-filter">
          <span className="sr-only">Bestellstatus filtern</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">Alle Bestellungen</option>
            <option value="open">Offen</option>
            <option value="shipped">Versendet</option>
            <option value="cancelled">Storniert</option>
            <option value="collected">Abgeholt</option>
            <option value="not_required">Kein Versand</option>
          </select>
        </label>
      </div>
      <div
        className="admin-table-scroll"
        role="region"
        aria-label="Bestellübersicht"
        tabIndex={0}
      >
        <table className="admin-table">
          <caption className="sr-only">
            Bestellungen mit Zahlung und Versandstatus
          </caption>
          <thead>
            <tr>
              <th scope="col">Bestellung</th>
              <th scope="col">Kund:in</th>
              <th scope="col">Betrag</th>
              <th scope="col">Zahlung</th>
              <th scope="col">Versand</th>
              <th scope="col">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((order) => (
              <tr
                key={order.id}
                className={
                  selectedId === order.id ? "admin-row-selected" : undefined
                }
              >
                <th scope="row">
                  <strong>{order.number}</strong>
                  <span>
                    <time dateTime={order.createdAt}>
                      {date.format(new Date(order.createdAt))}
                    </time>
                  </span>
                </th>
                <td>
                  <strong>{order.customer.name}</strong>
                  <span>
                    {order.items.reduce(
                      (total, item) => total + item.quantity,
                      0,
                    )}{" "}
                    Artikel
                  </span>
                </td>
                <td>
                  <Price amount={orderTotal(order)} />
                </td>
                <td>
                  <StatusBadge status={order.payment} />
                </td>
                <td>
                  <StatusBadge status={order.status} />
                </td>
                <td>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    disabled={!onSelect}
                    aria-label={`Bestellung ${order.number} ansehen`}
                    aria-controls={detailId}
                    aria-expanded={
                      detailId ? selectedId === order.id : undefined
                    }
                    onClick={() => onSelect?.(order)}
                  >
                    <ArrowUpRight />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visible.length === 0 && (
        <div className="admin-empty">
          <ShoppingBag />
          <strong>Keine Bestellungen gefunden.</strong>
          <p>Versuche einen anderen Namen oder Status.</p>
        </div>
      )}
      <p className="admin-feedback" role="status">
        {visible.length} von {orders.length} Bestellungen
      </p>
    </div>
  );
}
