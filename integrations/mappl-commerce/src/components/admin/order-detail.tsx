"use client";

import { Truck, X, MapPin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/shop/price";
import { StatusBadge } from "./status-badge";
import { orderTotal, type Order } from "./types";

export function OrderDetail({
  order,
  onShip,
  onClose,
}: {
  order: Order;
  onShip?: (id: string) => void;
  onClose?: () => void;
}) {
  const canShip = order.status === "open" && order.payment === "paid";
  return (
    <section
      className="admin-panel admin-order-detail"
      aria-label={`Details zu ${order.number}`}
    >
      <div className="admin-panel-heading">
        <div>
          <p className="eyebrow">BESTELLDETAILS</p>
          <h3>{order.number}</h3>
        </div>
        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Bestelldetails schließen"
          >
            <X />
          </Button>
        )}
      </div>
      <div className="admin-detail-status">
        <StatusBadge status={order.payment} />
        <StatusBadge status={order.status} />
      </div>
      <div className="admin-address-grid">
        <div>
          <h4>
            <Mail size={15} /> Kontakt
          </h4>
          <strong>{order.customer.name}</strong>
          <p>{order.customer.email}</p>
        </div>
        <div>
          <h4>
            <MapPin size={15} /> Lieferadresse
          </h4>
          <address>
            {order.customer.address.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </address>
        </div>
      </div>
      <ul className="admin-order-items">
        {order.items.map((item) => (
          <li key={item.id}>
            <span className="admin-item-quantity">{item.quantity}×</span>
            <div>
              <strong>{item.name}</strong>
              <span>{item.variant}</span>
            </div>
            <Price amount={item.unitPrice * item.quantity} />
          </li>
        ))}
      </ul>
      <dl className="admin-order-totals">
        <div>
          <dt>Artikel</dt>
          <dd>
            <Price amount={orderTotal(order) - order.shipping} />
          </dd>
        </div>
        <div>
          <dt>Versand</dt>
          <dd>
            <Price amount={order.shipping} />
          </dd>
        </div>
        <div>
          <dt>Gesamt</dt>
          <dd>
            <Price amount={orderTotal(order)} />
          </dd>
        </div>
      </dl>
      <div className="admin-detail-footer">
        <p>
          {order.status === "shipped"
            ? "Diese Bestellung wurde als versendet markiert."
            : order.status === "cancelled"
              ? "Diese Bestellung ist storniert."
              : order.payment !== "paid"
                ? "Versand nach bestätigtem Zahlungseingang möglich."
                : "Bezahlt und bereit zum Packen."}
        </p>
        <Button
          disabled={!canShip || !onShip}
          onClick={() => onShip?.(order.id)}
        >
          <Truck size={16} />
          Als versendet markieren
        </Button>
      </div>
    </section>
  );
}
