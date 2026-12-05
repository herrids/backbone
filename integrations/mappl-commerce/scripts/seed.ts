import { runSetup } from "./lib/run-setup";
import { seedInitialData } from "./lib/setup";

let result: string | undefined;
await runSetup(async (tx) => {
  result = await seedInitialData(tx);
});
console.log(
  result === "created"
    ? "Mapplwein-Seiten und Beispielkatalog angelegt. Checkout ist standardmäßig deaktiviert."
    : "Mapplwein-Inhalte aktualisiert, soweit sie noch dem ursprünglichen Seed entsprechen. Eigene Bearbeitungen und Katalogeinstellungen bleiben erhalten.",
);
