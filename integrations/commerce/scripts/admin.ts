import { runSetup } from "./lib/run-setup";
import { setupAdmin } from "./lib/setup";

const resetPassword = process.argv.includes("--reset-password");
let result: string | undefined;
await runSetup(async (tx) => {
  result = await setupAdmin(tx, process.env, { resetPassword });
});
console.log(
  result === "reset"
    ? "Admin-Passwort geändert; bisherige Sitzungen widerrufen."
    : result === "created"
      ? "Admin-Zugang eingerichtet."
      : "Admin-Zugang bereits vorhanden. Passwort und Sitzungen bleiben erhalten.",
);
