"use client";

import { useState } from "react";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Price } from "@/components/shop/price";
import type { Customer } from "./types";

export function CustomersTable({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const visible = customers.filter((customer) =>
    `${customer.name} ${customer.email} ${customer.city}`
      .toLocaleLowerCase("de")
      .includes(query.toLocaleLowerCase("de")),
  );
  return (
    <div className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Kund:innen</h3>
          <p>Wer bei uns kauft. Und immer wiederkommt.</p>
        </div>
        <Users size={20} />
      </div>
      <div className="admin-toolbar">
        <label className="admin-search">
          <span className="sr-only">Kund:innen durchsuchen</span>
          <Search size={16} />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, E-Mail oder Ort suchen …"
          />
        </label>
      </div>
      <div
        className="admin-table-scroll"
        role="region"
        aria-label="Kundenübersicht"
        tabIndex={0}
      >
        <table className="admin-table">
          <caption className="sr-only">
            Kund:innen mit Bestellanzahl und bezahltem Einkaufswert
          </caption>
          <thead>
            <tr>
              <th scope="col">Kund:in</th>
              <th scope="col">Ort</th>
              <th scope="col">Bestellungen</th>
              <th scope="col">Bezahlt</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((customer) => (
              <tr key={customer.id}>
                <th scope="row">
                  <strong>{customer.name}</strong>
                  <span>{customer.email}</span>
                </th>
                <td>{customer.city}</td>
                <td>{customer.orders}</td>
                <td>
                  <Price amount={customer.totalSpent} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visible.length === 0 && (
        <div className="admin-empty">
          <Users />
          <strong>Keine Kund:innen gefunden.</strong>
          <p>Ändere deinen Suchbegriff.</p>
        </div>
      )}
      <p className="admin-feedback" role="status">
        {visible.length} von {customers.length} Kund:innen
      </p>
    </div>
  );
}
