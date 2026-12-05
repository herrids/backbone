import { requireAdmin } from "@/lib/server/auth";
import { getSettings } from "@/lib/server/data";
import { SettingsEditor } from "@/components/management/content-editor";
export default async function Settings() {
  await requireAdmin();
  return (
    <>
      <header className="manage-heading">
        <p className="eyebrow">Der Rahmen für deinen Shop</p>
        <h1>Einstellungen</h1>
        <p>
          Betreiber, Versand, Freigaben und Altersprüfung. Zugangsdaten werden
          ausschließlich über die Umgebung konfiguriert.
        </p>
      </header>
      <SettingsEditor settings={await getSettings()} />
    </>
  );
}
