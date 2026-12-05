"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAuthClient } from "better-auth/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
const authClient = createAuthClient();
export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const result = await authClient.signIn.email({
        email: String(data.get("email")),
        password: String(data.get("password")),
        rememberMe: false,
      });
      if (result.error) {
        setError(
          result.error.status === 429
            ? "Zu viele Versuche. Bitte später erneut anmelden."
            : "Anmeldung nicht möglich. Bitte Zugangsdaten prüfen.",
        );
        setPending(false);
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError(
        "Die Anmeldung ist gerade nicht erreichbar. Bitte erneut versuchen.",
      );
      setPending(false);
    }
  }
  return (
    <form className="manage-form" onSubmit={submit}>
      <div className="form-field">
        <Label htmlFor="email">E-Mail-Adresse</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </div>
      <div className="form-field">
        <Label htmlFor="password">Passwort</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {!configured && (
        <p className="club-notice">
          Zuerst Datenbank und Authentifizierung konfigurieren und mit{" "}
          <code>npm run admin:setup</code> einen Administrator anlegen.
        </p>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending || !configured}>
        {pending ? "Anmeldung läuft …" : "Sicher anmelden"}
      </Button>
    </form>
  );
}
export function LogoutButton() {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      onClick={async () => {
        await authClient.signOut();
        router.push("/admin/login");
        router.refresh();
      }}
    >
      Abmelden
    </Button>
  );
}
