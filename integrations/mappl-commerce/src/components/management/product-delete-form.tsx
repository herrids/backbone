"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProduct } from "@/lib/server/admin-actions";

export function ProductDeleteForm({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState(deleteProduct, {});

  return (
    <section className="manage-panel">
      <h2>Produkt löschen</h2>
      <p>
        Das Produkt und alle Varianten werden endgültig gelöscht. Produkte mit
        Bestellungen oder Mitgliedschaften können unter Veröffentlichung
        archiviert werden.
      </p>
      <form
        action={action}
        className="manage-form"
        onSubmit={(event) => {
          if (
            !window.confirm(
              `„${name}“ und alle Varianten endgültig löschen? Diese Aktion kann nicht rückgängig gemacht werden.`,
            )
          )
            event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <div className="form-actions">
          <Button type="submit" variant="destructive" disabled={pending}>
            <Trash2 size={16} />
            {pending ? "Wird gelöscht …" : "Produkt löschen"}
          </Button>
          {state.error && (
            <p className="form-error" role="alert">
              {state.error}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
