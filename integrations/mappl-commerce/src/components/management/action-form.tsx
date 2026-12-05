"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/server/admin-actions";
export function ActionForm({
  action,
  children,
  label = "Änderungen speichern",
  className = "",
  payload,
  fields,
  destructive = false,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children?: React.ReactNode;
  label?: string;
  className?: string;
  payload?: unknown;
  fields?: Record<string, string>;
  destructive?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={`manage-form ${className}`}>
      {payload !== undefined && (
        <input type="hidden" name="payload" value={JSON.stringify(payload)} />
      )}
      {fields &&
        Object.entries(fields).map(([name, value]) => (
          <input type="hidden" key={name} name={name} value={value} />
        ))}
      {children}
      <div className="form-actions">
        <Button
          type="submit"
          disabled={pending}
          variant={destructive ? "destructive" : "default"}
        >
          {pending ? "Wird gespeichert …" : label}
        </Button>
        {state.error && (
          <p className="form-error" role="alert">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="form-success" role="status">
            {state.success}
          </p>
        )}
      </div>
    </form>
  );
}
