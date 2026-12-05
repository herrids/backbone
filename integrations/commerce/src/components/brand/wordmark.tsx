import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export function CommerceMark({ className }: { className?: string }) {
  return (
    <ShoppingBag
      aria-hidden="true"
      className={cn("commerce-mark", className)}
      strokeWidth={1.6}
    />
  );
}

export function Wordmark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "wordmark text-primary",
        compact && "wordmark-compact",
        className,
      )}
    >
      <CommerceMark />
      <span>Commerce</span>
    </span>
  );
}
