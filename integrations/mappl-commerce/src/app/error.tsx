"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="club-container club-page club-empty">
      <p className="eyebrow">Mapplwein</p>
      <h1>Ein kurzer Zwischenstopp.</h1>
      <p>
        Diese Seite ist gerade nicht erreichbar. Bitte versuche es noch einmal.
      </p>
      <Button onClick={reset}>Erneut versuchen</Button>
      <Link href="/" className="text-link">
        Zur Startseite
      </Link>
    </main>
  );
}
