import { runSetup } from "./lib/run-setup";
import { seedInitialData } from "./lib/setup";

let result: string | undefined;
await runSetup(async (tx) => {
  result = await seedInitialData(tx);
});
console.log(
  result === "created"
    ? "Commerce-Seiten und Beispielkatalog angelegt. Checkout ist standardmäßig deaktiviert."
    : "Commerce-Standardinhalte geprüft. Eigene Bearbeitungen und Katalogeinstellungen bleiben erhalten.",
);
