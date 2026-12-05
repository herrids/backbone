import { cn } from "@/lib/utils";

/** Decorative, single-ink illustration inspired by a Hessian Geripptes. */
export function CiderGlass({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 104"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("cider-glass", className)}
    >
      <path d="m26 25 8 65q14 6 28 0l8-65" />
      <ellipse cx="48" cy="25" rx="22" ry="6" />
      <path d="M28 38q20 9 40 0" />
      <path
        d="m31 59 27 28M42 59l19 20M54 59l9 9M33 73l14 15M65 59 38 88M54 59 34 80M42 59 32 69M63 74 49 89"
        strokeWidth="2"
        opacity=".75"
      />
      <path d="M41 48h.1M55 48h.1" strokeWidth="5" />
      <path d="M44 54q4 4 8 0M33 93q15 5 30 0M16 28l-6-3M19 16l-4-6M78 16l4-6M82 28l6-3" />
    </svg>
  );
}
