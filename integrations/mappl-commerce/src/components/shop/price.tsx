import { cn } from "@/lib/utils";

const formatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});
/** Amounts are always integer euro cents. A suffix distinguishes recurring fees. */
export function Price({
  amount,
  suffix,
  className,
}: {
  amount: number;
  suffix?: string;
  className?: string;
}) {
  return (
    <span className={cn("price", className)}>
      {formatter.format(amount / 100)}
      {suffix && <span className="price-suffix"> / {suffix}</span>}
    </span>
  );
}
