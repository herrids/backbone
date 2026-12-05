import { designVariables, resolveDesignSystem } from "@site-backbone/core";
import type { DesignSystem, SiteConfig, SiteContent } from "@site-backbone/core";
import { shopModule } from "@site-backbone/shop";

type StudioSite = SiteConfig & { content: SiteContent };

export interface StudioState {
  version: 1;
  sites: StudioSite[];
  systems: DesignSystem[];
  siteId: string;
}

const storageKey = "site-backbone-studio";
const initialState: StudioState = {
  version: 1,
  siteId: "atelier",
  sites: [
    {
      id: "atelier",
      name: "Atelier Norden",
      designSystemId: "sand",
      modules: {},
      content: {
        heading: "Raum für gute Ideen.",
        description: "Ein unabhängiges Atelier für Gestaltung und Zusammenarbeit.",
        actionLabel: "Mehr erfahren",
      },
    },
    {
      id: "marktladen",
      name: "Marktladen",
      designSystemId: "moos",
      modules: { shop: true },
      content: {
        heading: "Gutes aus der Nähe.",
        description: "Eine kleine Auswahl an Dingen für jeden Tag.",
        actionLabel: "Produkte ansehen",
      },
    },
  ],
  systems: [
    {
      id: "sand",
      name: "Sand & Tinte",
      colors: {
        background: "#f5efe5", surface: "#fffaf1", text: "#24251d",
        muted: "#5e594c", accent: "#27281f", onAccent: "#fffaf1",
      },
      typography: { heading: "Georgia, serif", body: "system-ui, sans-serif" },
      radius: 5,
      spacing: 16,
    },
    {
      id: "moos",
      name: "Moos & Kreide",
      colors: {
        background: "#ebefe6", surface: "#f8faf2", text: "#142e23",
        muted: "#405d4c", accent: "#23543a", onAccent: "#f8faf2",
      },
      typography: { heading: "system-ui, sans-serif", body: "system-ui, sans-serif" },
      radius: 15,
      spacing: 18,
    },
  ],
};

export const demoShop = shopModule({
  async listPublishedProducts() {
    return [
      { id: "bag", name: "Stoffbeutel", priceInCents: 1600, currency: "EUR", kind: "physical", inStock: true },
      { id: "membership", name: "Fördermitgliedschaft", priceInCents: 4500, currency: "EUR", kind: "membership", interval: "year" },
    ];
  },
});

export function loadState(): { state: StudioState; warning: string } {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return { state: structuredClone(initialState), warning: "" };
    const state = JSON.parse(saved) as StudioState;
    if (state.version !== 1 || !state.sites.some(({ id }) => id === state.siteId)) {
      throw new Error("Unbekanntes Format");
    }
    state.systems.forEach(designVariables);
    for (const site of state.sites) {
      resolveDesignSystem(site, state.systems);
      if (!site.modules || typeof site.content.heading !== "string"
        || typeof site.content.description !== "string" || typeof site.content.actionLabel !== "string") {
        throw new Error("Ungültige Website");
      }
    }
    return { state, warning: "" };
  } catch {
    return {
      state: structuredClone(initialState),
      warning: "Die gespeicherten Einstellungen konnten nicht geladen werden. Die Vorschau zeigt Beispieldaten.",
    };
  }
}

export function storeState(state: StudioState): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
