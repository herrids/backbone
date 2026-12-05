const billing: Record<string, string> = {
  PAID: "Bezahlt",
  PENDING: "Zahlung ausstehend",
  PAST_DUE: "Beitrag überfällig",
  CANCELED: "Wiederkehrender Einzug beendet",
  REFUNDED: "Erstattet",
  PARTIALLY_REFUNDED: "Teilweise erstattet",
  FAILED: "Zahlung fehlgeschlagen",
  EXPIRED: "Zahlung abgelaufen",
  OPEN: "Offen",
  INCOMPLETE: "Zahlung noch nicht abgeschlossen",
  INCOMPLETE_EXPIRED: "Zahlung abgelaufen",
  TRIALING: "Testphase",
  UNPAID: "Unbezahlt",
  VOID: "Aufgehoben",
  UNCOLLECTIBLE: "Nicht einziehbar",
};
export function billingLabel(status: string) {
  return billing[status] || "Wird bearbeitet";
}
