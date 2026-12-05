import test from "node:test";
import assert from "node:assert/strict";
import { blockOf, importBeyond, pageOf, readProject, relativePath, renderPage, safeHref, siteOf } from "@site-backbone/builder";

const theme = {
  id: "sand", name: "Sand", colors: {
    background: "#ffffff", surface: "#eeeeee", text: "#202020",
    muted: "#505050", accent: "#345678", onAccent: "#ffffff",
  }, typography: { heading: "Georgia, serif", body: "system-ui, sans-serif" }, radius: 5, spacing: 16,
};

test("a compiled subpage uses relative internal links and safe rich text", () => {
  const page = pageOf("Über uns", "ueber-uns", [blockOf("hero", {
    title: '**Hallo** <script>alert("x")</script>',
    text: "*Text*", link: "/kontakt/#info", linkLabel: "Kontakt",
  })]);
  const site = siteOf("Test", theme.id);
  site.pages.push(page);
  assert.equal(relativePath(page, "/kontakt/#info"), "../kontakt/#info");
  const document = renderPage(site, page, theme);
  assert.match(document, /href="\.\.\/kontakt\/#info"/);
  assert.match(document, /<strong>Hallo<\/strong> &lt;script&gt;/);
  assert.doesNotMatch(document, /<script>/);
  assert.equal(safeHref("javascript:alert(1)"), false);
  assert.equal(safeHref("//bad.example/"), false);
  assert.equal(safeHref("/x/%2e%2e/y"), false);
});

test("hidden sections and disabled shop blocks are never included in the exported document", () => {
  const site = siteOf("Test", theme.id);
  site.pages[0].blocks.push(blockOf("text", { title: "Hidden content", hidden: true }), blockOf("productGrid", { title: "Storefront" }));
  const withoutShop = renderPage(site, site.pages[0], theme);
  assert.doesNotMatch(withoutShop, /Storefront|Hidden content/);
  site.shop = { enabled: true, origin: "https://shop.example.org" };
  const rendered = renderPage(site, site.pages[0], theme, { shopScript: "./assets/shop.js" });
  assert.match(rendered, /data-shop="https:\/\/shop.example.org"/);
  assert.match(rendered, /src="\.\/assets\/shop.js"/);
});

test("published snapshots validate separately from their current draft and preserve their theme", () => {
  const site = siteOf("Test", theme.id);
  const published = { site: structuredClone(site), theme: structuredClone(theme), at: new Date().toISOString() };
  site.pages[0].blocks[0].title = "Draft only";
  const project = readProject({ version: 2, sites: [site], systems: [theme], published: { [site.id]: published } });
  assert.doesNotMatch(renderPage(published.site, published.site.pages[0], published.theme), /Draft only/);
  assert.equal(project.published[site.id].site.pages[0].blocks[0].title, "Test");
  assert.throws(() => readProject({ ...project, sites: [{ ...site, pages: [pageOf("Not home", "missing-home")] }] }), /kein gültiges/);
});

test("Beyond the Pose backup becomes its own editable site", () => {
  const site = importBeyond({ content: {
    texts: { heroTitle: "Yoga", heroSubtitle: "Stille", aboutStory: "Biografie" },
    settings: { heroImage: "/media/picture.webp", email: "hello@example.org" },
    faqs: [{ question: "Wo?", answer: "Hier." }],
    workshopGallery: [{ src: "/media/room.webp", alt: "Raum" }],
  } }, "Import", theme.id, "https://website.example.org");
  assert.equal(site.pages[0].blocks[0].image, "https://website.example.org/media/picture.webp");
  assert.equal(site.pages.find(page => page.slug === "klassen").blocks.find(block => block.type === "faq").entries[0].text, "Hier.");
  assert.equal(site.pages.find(page => page.slug === "kontakt").blocks[0].link, "mailto:hello@example.org");
});
