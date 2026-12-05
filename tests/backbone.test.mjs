import { test } from "node:test";
import assert from "node:assert/strict";
import { designVariables, enabledModules, resolveDesignSystem } from "@site-backbone/core";
import { productPrice, shopModule } from "@site-backbone/shop";

const sand = {
  id: "sand", name: "Sand",
  colors: {
    background: "#ffffff", surface: "#eeeeee", text: "#202020",
    muted: "#505050", accent: "#345678", onAccent: "#ffffff",
  },
  typography: { heading: "Georgia, serif", body: "system-ui, sans-serif" },
  radius: 5, spacing: 16,
};
const forest = {
  ...sand, id: "forest", name: "Forest", colors: { ...sand.colors, accent: "#245842" },
};
const showcase = { id: "showcase", name: "Showcase", designSystemId: "sand", modules: {} };
const store = { id: "store", name: "Store", designSystemId: "forest", modules: { shop: true } };

test("each site uses its own design system and CSS variables", () => {
  const systems = [sand, forest];
  assert.equal(designVariables(resolveDesignSystem(showcase, systems))["--site-accent"], "#345678");
  assert.equal(designVariables(resolveDesignSystem(store, systems))["--site-accent"], "#245842");
  assert.equal(designVariables(sand)["--site-radius"], "5px");
  assert.throws(() => resolveDesignSystem(showcase, [forest]), /fehlt/);
});

test("CSS variables require valid color, font and measurement tokens", () => {
  assert.throws(() => designVariables({ ...sand, colors: { ...sand.colors, accent: "red" } }), /Farbwert/);
  assert.throws(() => designVariables({ ...sand, typography: { ...sand.typography, heading: "url(example)" } }), /Schriftfamilie/);
  assert.throws(() => designVariables({ ...sand, radius: NaN }), /Radius|radius/);
});

test("the shop is opt-in and membership supports recurring contributions", async () => {
  const membership = {
    id: "member", name: "Fördermitgliedschaft", currency: "EUR", priceInCents: 4500,
    kind: "membership", interval: "year",
  };
  const shop = shopModule({ async listPublishedProducts() { return [membership]; } });
  assert.deepEqual(enabledModules(showcase, [shop]), []);
  const [active] = enabledModules(store, [shop]);
  const [product] = await active.backend.listPublishedProducts();
  assert.match(productPrice(product, "de-DE"), /45,00.*€.*Jahr/);
});
