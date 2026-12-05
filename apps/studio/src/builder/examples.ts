import { blockOf, pageOf, siteOf } from "@site-backbone/builder";
import type { Project } from "@site-backbone/builder";
import { loadState } from "../state";

function hasLegacyStudio() {
  try { return Boolean(localStorage.getItem("site-backbone-studio")); } catch { return false; }
}

export function starterProject(): Project {
  const old = loadState().state;
  const systems = old.systems;
  const [first, second = first] = systems;
  const atelier = siteOf("Studio Morgen", first.id);
  atelier.id = "studio-morgen";
  atelier.footer = "Praxis für Bewegung und Ruhe";
  atelier.pages = [
    pageOf("Startseite", "", [
      blockOf("hero", {
        eyebrow: "Studio für Bewegung & Ruhe", title: "Raum für einen neuen Anfang.",
        text: "Yoga, bewusste Bewegung und kleine Auszeiten. In deinem eigenen Tempo.",
        image: "/examples/coast.webp", alt: "Eine Person steht an einem ruhigen Küstenabschnitt", link: "/angebot/", linkLabel: "Angebot entdecken",
      }),
      blockOf("features", { appearance: "surface", title: "Zeit für dich", entries: [
        { id: "yoga", title: "Yoga", text: "Bewegung, Atem und Kraft in kleinen Gruppen." },
        { id: "workshops", title: "Workshops", text: "Vertiefe deine Praxis an einem gemeinsamen Nachmittag." },
        { id: "einzeln", title: "Einzelstunden", text: "Ein persönlicher Raum für deine Fragen und Ziele." },
      ] }),
      blockOf("cta", { title: "Wir sehen uns auf der Matte.", linkLabel: "Kontakt aufnehmen", link: "/kontakt/", layout: "center" }),
    ]),
    pageOf("Angebot", "angebot", [
      blockOf("image", { title: "Deine Praxis", text: "Eine Verabredung mit dir selbst. Hier findest du unser Kursangebot.", image: "/examples/practice.webp", alt: "Klangschale und Reflexionsmaterial" }),
      blockOf("schedule", { entries: [{ id: "kurs", title: "Sanfter Einstieg", text: "Mittwoch · 18 Uhr · Studio" }] }),
      blockOf("faq"),
    ]),
    pageOf("Kontakt", "kontakt", [blockOf("contact", { title: "Schreib uns." })]),
  ];
  const market = siteOf("Marktladen", second.id);
  market.id = "markt";
  market.shop.enabled = true;
  market.pages = [
    pageOf("Startseite", "", [
      blockOf("hero", { title: "Gutes aus der Nähe.", eyebrow: "Der Marktladen", text: "Eine kleine Auswahl an Dingen für jeden Tag.", link: "/sortiment/", linkLabel: "Sortiment ansehen" }),
      blockOf("productGrid", { title: "Aus dem Laden", appearance: "surface" }),
    ]),
    pageOf("Sortiment", "sortiment", [blockOf("productGrid")]),
  ];
  const oldSites: ReturnType<typeof siteOf>[] = [];
  if (hasLegacyStudio()) {
    for (const item of old.sites) {
      const site = siteOf(item.name, item.designSystemId);
      site.shop.enabled = item.modules.shop === true;
      site.pages[0].blocks = [blockOf("hero", { title: item.content.heading, text: item.content.description, linkLabel: item.content.actionLabel })];
      if (site.shop.enabled) site.pages[0].blocks.push(blockOf("productGrid"));
      oldSites.push(site);
    }
  }
  return { version: 2, systems, sites: [atelier, market, ...oldSites], published: {} };
}
