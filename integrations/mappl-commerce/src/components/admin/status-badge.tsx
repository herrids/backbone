import { Badge } from "@/components/ui/badge";
import type { OrderStatus, PaymentStatus } from "./types";

const statuses = {
  open: { label: "Offen", tone: "warning" },
  shipped: { label: "Versendet", tone: "success" },
  cancelled: { label: "Storniert", tone: "neutral" },
  paid: { label: "Bezahlt", tone: "success" },
  pending: { label: "Ausstehend", tone: "warning" },
  refunded: { label: "Erstattet", tone: "neutral" },
  partially_refunded: { label: "Teilweise erstattet", tone: "warning" },
  failed: { label: "Fehlgeschlagen", tone: "danger" },
  expired: { label: "Abgelaufen", tone: "neutral" },
  collected: { label: "Abgeholt", tone: "success" },
  not_required: { label: "Kein Versand", tone: "neutral" },
  available: { label: "Auf Lager", tone: "success" },
  low: { label: "Wird knapp", tone: "warning" },
  empty: { label: "Nicht verfügbar", tone: "danger" },
} as const;

export function StatusBadge({
  status,
}: {
  status: OrderStatus | PaymentStatus | "available" | "low" | "empty";
}) {
  const { label, tone } = statuses[status];
  return (
    <Badge variant="outline" className={`admin-status admin-status-${tone}`}>
      <span aria-hidden="true" />
      {label}
    </Badge>
  );
}
