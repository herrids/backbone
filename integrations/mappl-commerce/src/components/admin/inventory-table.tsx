"use client";

import { useId, useRef, useState } from "react";
import { Search, PackageSearch, Pencil, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "./status-badge";
import type { InventoryItem } from "./types";

/** Stock is physical stock; reserved quantities are included in it. */
export function InventoryTable({
  items,
  onStockChange,
}: {
  items: InventoryItem[];
  onStockChange?: (id: string, stock: number) => void | Promise<void>;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const rows = useRef(new Map<string, HTMLTableRowElement>());
  const toolbar = useRef<HTMLDivElement>(null);
  const visible = items.filter(
    (item) =>
      `${item.name} ${item.variant} ${item.sku}`
        .toLocaleLowerCase("de")
        .includes(query.toLocaleLowerCase("de")) &&
      (filter === "all" ||
        item.stock - item.reserved <= item.lowStockThreshold),
  );

  function finishEditing(itemId: string) {
    setEditing(null);
    requestAnimationFrame(() => {
      const button = rows.current.get(itemId)?.querySelector("button");
      (button ?? toolbar.current?.querySelector("input"))?.focus();
    });
  }

  async function save(item: InventoryItem) {
    const value = Number(draft);
    if (
      draft.trim() === "" ||
      !Number.isSafeInteger(value) ||
      value < item.reserved
    ) {
      setMessage(
        `Bitte eine ganze Zahl ab ${item.reserved} eingeben. Reservierte Artikel sind im Bestand enthalten.`,
      );
      return;
    }
    try {
      await onStockChange?.(item.id, value);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Speichern fehlgeschlagen. Bitte erneut versuchen.");
      return;
    }
    finishEditing(item.id);
    setMessage(
      `Bestand für ${item.name}, ${item.variant}: ${value} Stück übernommen.`,
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Bestände</h3>
          <p>Jede Variante im Blick. Reservierungen mitgedacht.</p>
        </div>
        <span className="admin-count">{items.length} Varianten</span>
      </div>
      <div className="admin-toolbar" ref={toolbar}>
        <label className="admin-search">
          <span className="sr-only">Bestände durchsuchen</span>
          <Search size={16} />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Produkt, Variante oder SKU suchen …"
          />
        </label>
        <label className="admin-filter">
          <span className="sr-only">Bestandsfilter</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">Alle Bestände</option>
            <option value="low">Nachbestellen</option>
          </select>
        </label>
      </div>
      <div
        className="admin-table-scroll"
        role="region"
        aria-label="Bestände nach Produktvariante"
        tabIndex={0}
      >
        <table className="admin-table">
          <caption className="sr-only">
            Physischer, reservierter und verfügbarer Bestand
          </caption>
          <thead>
            <tr>
              <th scope="col">Produkt / Variante</th>
              <th scope="col">Bestand</th>
              <th scope="col">Reserviert</th>
              <th scope="col">Verfügbar</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Aktion</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const available = item.stock - item.reserved;
              return (
                <tr
                  key={item.id}
                  ref={(element) => {
                    if (element) rows.current.set(item.id, element);
                    else rows.current.delete(item.id);
                  }}
                >
                  <th scope="row">
                    <strong>{item.name}</strong>
                    <span>
                      {item.variant} · <code>{item.sku}</code>
                    </span>
                  </th>
                  <td>
                    {editing === item.id ? (
                      <form
                        id={`${id}-stock`}
                        onSubmit={(event) => {
                          event.preventDefault();
                          save(item);
                        }}
                      >
                        <Input
                          autoFocus
                          aria-label={`Bestand für ${item.name}, ${item.variant}`}
                          aria-describedby={`${id}-feedback`}
                          type="number"
                          min={item.reserved}
                          step={1}
                          required
                          max={Number.MAX_SAFE_INTEGER}
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          className="admin-stock-input"
                        />
                      </form>
                    ) : (
                      item.stock
                    )}
                  </td>
                  <td>{item.reserved}</td>
                  <td>
                    <strong>{available}</strong>
                  </td>
                  <td>
                    <StatusBadge
                      status={
                        available <= 0
                          ? "empty"
                          : available <= item.lowStockThreshold
                            ? "low"
                            : "available"
                      }
                    />
                  </td>
                  <td>
                    {editing === item.id ? (
                      <div className="admin-row-actions">
                        <Button
                          type="submit"
                          form={`${id}-stock`}
                          variant="outline"
                          size="icon-sm"
                          aria-label="Bestand übernehmen"
                        >
                          <Check />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Bearbeiten abbrechen"
                          onClick={() => {
                            finishEditing(item.id);
                            setMessage("");
                          }}
                        >
                          <X />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={!onStockChange}
                        aria-label={`Bestand bearbeiten: ${item.name}, ${item.variant}`}
                        onClick={() => {
                          setEditing(item.id);
                          setDraft(String(item.stock));
                          setMessage("");
                        }}
                      >
                        <Pencil />
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {visible.length === 0 && (
        <div className="admin-empty">
          <PackageSearch />
          <strong>Keine passenden Varianten.</strong>
          <p>Ändere die Suche oder den Bestandsfilter.</p>
        </div>
      )}
      <p className="admin-feedback" role="status" id={`${id}-feedback`}>
        {message ||
          `${visible.length} von ${items.length} Varianten · Verfügbar = Bestand minus Reservierungen`}
      </p>
    </div>
  );
}
