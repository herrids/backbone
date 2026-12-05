import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { LoginForm } from "@/components/management/login-form";
import { ThemeSwitcher } from "@/components/theme-switcher";
export default function Login() {
  return (
    <main className="admin-login">
      <Link href="/" aria-label="Zur Startseite">
        <Wordmark />
      </Link>
      <p className="eyebrow">Mapplwein · Vereinsverwaltung</p>
      <h1>
        Willkommen
        <br />
        <em>zurück.</em>
      </h1>
      <p>Hier pflegst du Mapplwein, den Verein und den Cider Social Club.</p>
      <LoginForm
        configured={
          !!process.env.DATABASE_URL && !!process.env.BETTER_AUTH_SECRET
        }
      />
      <div className="admin-login-utilities">
        <Link href="/" className="text-link">
          Zurück zur Website
        </Link>
        <ThemeSwitcher />
      </div>
    </main>
  );
}
