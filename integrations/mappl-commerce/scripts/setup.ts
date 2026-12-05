import { runSetup } from "./lib/run-setup";
import { seedInitialData, setupAdmin } from "./lib/setup";

await runSetup(async (tx) => {
  await setupAdmin(tx, process.env, { initialOnly: true });
  await seedInitialData(tx);
});
console.log(
  "Einrichtung abgeschlossen. Unbearbeitete Seed-Texte sind auf Mapplwein aktualisiert. Eigene Inhalte, Passwörter und Sitzungen bleiben erhalten.",
);
