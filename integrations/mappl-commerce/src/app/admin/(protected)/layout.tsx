import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/auth";
import { AdminNav } from "@/components/management/admin-nav";
import { ThemeSwitcher } from "@/components/theme-switcher";
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main className="club-loading" role="status">
          Verwaltung wird geladen …
        </main>
      }
    >
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  return (
    <div className="manage-shell">
      <a href="#admin-main" className="skip-link">
        Zum Inhalt springen
      </a>
      <AdminNav />
      <div className="manage-main">
        <header className="manage-topbar">
          <span>Mappl Streuobst e.V.</span>
          <div className="manage-topbar-actions">
            <span>{admin.name}</span>
            <ThemeSwitcher />
          </div>
        </header>
        <main id="admin-main" className="manage-content">
          {children}
        </main>
      </div>
    </div>
  );
}
