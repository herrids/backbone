import { cn } from "@/lib/utils";

export function AppleMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("apple-mark", className)}
    >
      <path d="M25 12c-1-7 5-10 12-9-1 7-5 10-12 9Z" fill="currentColor" />
      <path
        d="M23 15c-9-7-22 1-19 14 3 14 13 18 20 13 7 5 17 1 20-13 3-13-10-21-19-14Z"
        fill="currentColor"
      />
      <path
        d="M24 18c0-6-2-9-5-11"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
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
      <span
        role="img"
        aria-label="Mapplwein – Bad Camberg im Taunus"
        className="wordmark-image"
      />
    </span>
  );
}
