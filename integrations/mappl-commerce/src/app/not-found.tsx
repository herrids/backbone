import Link from "next/link";
import { ArrowRight } from "lucide-react";
export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404 · KURZ VOM WEG ABGEKOMMEN</p>
      <h1>Hier wächst noch nichts.</h1>
      <p>Diese Seite gibt es nicht. Zurück zu Mapplwein.</p>
      <Link href="/" className="primary-link">
        Zur Startseite
        <ArrowRight size={16} />
      </Link>
    </main>
  );
}
