import { test, expect } from "@playwright/test";
import { randomUUID, createHmac } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
const testEmail = `browser-${randomUUID()}@example.test`;
const testPassword = randomUUID() + randomUUID();
let client: PrismaClient | undefined;
let userId: string;
test.beforeAll(async () => {
  if (!process.env.TEST_DATABASE_URL) return;
  client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.TEST_DATABASE_URL }),
  });
  // This suite owns an isolated _test database. Reset counters between runs.
  await client.rateLimit.deleteMany();
  userId = randomUUID();
  await client.user.create({
    data: {
      id: userId,
      name: "Browser Test Admin",
      email: testEmail,
      emailVerified: true,
      role: "admin",
      accounts: {
        create: {
          id: randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: await hashPassword(testPassword),
        },
      },
    },
  });
});
test.afterAll(async () => {
  if (client) {
    await client.auditLog.deleteMany({ where: { actorId: userId } });
    await client.user.delete({ where: { id: userId } });
    await client.$disconnect();
  }
});
test("public pages, cart persistence and responsive navigation", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Commerce",
  );
  await expect(page).toHaveTitle("Commerce");
  await expect(page.getByRole("link", { name: "Shop entdecken" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.locator(".club-footer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: `test-results/home-${info.project.name}.png`,
    fullPage: true,
  });
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Menü öffnen" }).click();
    await page
      .getByRole("navigation", { name: "Mobile Navigation" })
      .getByRole("link", { name: "Shop", exact: true })
      .click();
  } else
    await page
      .getByRole("navigation", { name: "Hauptnavigation" })
      .getByRole("link", { name: "Shop", exact: true })
      .click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Shop",
  );
  await page.goto("/shop/t-shirt");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "T-Shirt",
  );
  await page.getByLabel("M", { exact: true }).check();
  await page.getByRole("button", { name: "In den Warenkorb" }).click();
  await page.goto("/warenkorb");
  await expect(
    page.getByRole("heading", { name: "T-Shirt" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "T-Shirt" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Menge erhöhen" }).click();
  await expect(page.locator("output")).toHaveText("2");
  await page.getByRole("link", { name: "Zur Kasse" }).click();
  await expect(
    page.getByLabel("E-Mail-Adresse", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Weiter zur sicheren Zahlung" }),
  ).toBeDisabled();
  await page.goto("/mitglied-werden");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Fördermitglied werden",
  );
  await page
    .getByRole("button", { name: "Wie werde ich Fördermitglied?" })
    .click();
  await expect(
    page.getByText(
      "Das geltende Aufnahmeverfahren wird vor Antragstellung angezeigt.",
      { exact: false },
    ),
  ).toBeVisible();
  await page.goto("/ueber-uns");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Über den Shop",
  );
  await page.goto("/rechtliches/impressum");
  await expect(page.getByRole("heading", { name: "Impressum" })).toBeVisible();
  expect(errors).toEqual([]);
});
test("private admin login and persisted product/content management", async ({
  page,
}) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Database not configured");
  const name = `Browser-Test ${randomUUID().slice(0, 8)}`;
  const slug = `browser-${randomUUID()}`;
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("E-Mail-Adresse").fill(testEmail);
  await page.getByLabel("Passwort").fill(testPassword);
  await page.getByRole("button", { name: "Sicher anmelden" }).click();
  await expect(
    page.getByRole("heading", { name: "Schön, dass du da bist." }),
  ).toBeVisible();
  await page.goto("/admin/produkte/neu");
  await expect(
    page.getByRole("button", { name: "Produkt löschen", exact: true }),
  ).toHaveCount(0);
  await page.getByLabel("Produktname", { exact: true }).fill(name);
  await page.getByLabel("URL-Kürzel").fill(slug);
  await page
    .getByLabel("Beschreibung", { exact: true })
    .fill("Automated browser integration fixture. Not for sale.");
  await page.getByLabel("Bruttopreis / Beitrag in Euro").fill("12.00");
  await page
    .getByLabel("Enthaltener Steuersatz in %", { exact: true })
    .fill("0");
  await page
    .getByLabel("Freigegebener Preis- und Steuerhinweis")
    .fill("Test only, no sale.");
  await page
    .getByText("Vorhandenes Bild aus dem Bildspeicher verwenden")
    .click();
  await page
    .getByLabel("Lokaler Pfad oder Blob-URL")
    .fill("/images/beispiel.png");
  await page.getByLabel("Lokaler Pfad oder Blob-URL").press("Enter");
  await page
    .getByLabel("Bildbeschreibung für Screenreader")
    .fill("Illustration eines Shirts als Testbild");
  await page.getByLabel("Artikelnummer (SKU)").fill(slug);
  await page.getByLabel("Physischer Bestand inkl. Reservierungen").fill("3");
  await page.getByLabel("Sichtbarkeit").selectOption("ACTIVE");
  await page
    .getByRole("button", { name: "Produkt speichern", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Produkt gespeichert.");
  try {
    await page.goto(`/shop/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.getByText("3 Stück verfügbar")).toBeVisible();
    const product = await client!.product.findUniqueOrThrow({
      where: { slug },
    });
    await page.goto(`/admin/produkte/${product.id}`);
    // Deleting uses its own form, even if there are invalid unsaved edits.
    await page.getByLabel("Produktname", { exact: true }).fill("");
    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toContain(name);
      await dialog.dismiss();
    });
    await page
      .getByRole("button", { name: "Produkt löschen", exact: true })
      .click();
    expect(await client!.product.count({ where: { id: product.id } })).toBe(1);
    await client!.variant.updateMany({
      where: { productId: product.id },
      data: { reserved: 1 },
    });
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .getByRole("button", { name: "Produkt löschen", exact: true })
      .click();
    await expect(
      page.getByRole("alert").filter({ hasText: "reservierte Bestände" }),
    ).toBeVisible();
    expect(await client!.product.count({ where: { id: product.id } })).toBe(1);
    await client!.variant.updateMany({
      where: { productId: product.id },
      data: { reserved: 0 },
    });
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .getByRole("button", { name: "Produkt löschen", exact: true })
      .click();
    await expect(page).toHaveURL(/\/admin\/produkte\?geloescht=1$/);
    await expect(
      page.getByRole("status").filter({ hasText: "Produkt gelöscht." }),
    ).toBeVisible();
    expect(await client!.product.count({ where: { id: product.id } })).toBe(0);
    expect(
      await client!.variant.count({ where: { productId: product.id } }),
    ).toBe(0);
    expect(
      await client!.auditLog.count({
        where: {
          entityId: product.id,
          actorId: userId,
          action: "product.deleted",
        },
      }),
    ).toBe(1);
    await expect(page.getByRole("link", { name, exact: false })).toHaveCount(0);
    await page.goto(`/shop/${slug}`);
    await expect(
      page.getByRole("heading", { name: "Hier wächst noch nichts." }),
    ).toBeVisible();
    await page.goto(`/admin/produkte/${product.id}`);
    await expect(
      page.getByRole("heading", { name: "Hier wächst noch nichts." }),
    ).toBeVisible();
    await page.goto("/admin/inhalte");
    await expect(page.getByLabel("Hauptüberschrift")).toBeVisible();
    const original = await page
      .getByLabel("Kurzbeschreibung", { exact: true })
      .inputValue();
    await page
      .getByLabel("Kurzbeschreibung", { exact: true })
      .fill(original + " Browser-Prüfung.");
    await page.getByRole("button", { name: "Änderungen speichern" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Änderungen gespeichert.",
    );
    await page.goto("/");
    await expect(page.locator(".club-intro")).toContainText("Browser-Prüfung.");
    await page.goto("/admin/inhalte");
    await page.getByLabel("Kurzbeschreibung", { exact: true }).fill(original);
    await page.getByRole("button", { name: "Änderungen speichern" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Änderungen gespeichert.",
    );
    await page.getByRole("button", { name: "Abmelden" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin/mitglieder");
    await expect(page).toHaveURL(/\/admin\/login/);
  } finally {
    const p = await client!.product.findUnique({ where: { slug } });
    if (p) {
      await client!.auditLog.deleteMany({ where: { entityId: p.id } });
      await client!.variant.deleteMany({ where: { productId: p.id } });
      await client!.product.delete({ where: { id: p.id } });
    }
  }
});
test("API boundaries reject unauthorized uploads and forged Stripe webhooks", async ({
  request,
}) => {
  const upload = await request.post("/api/admin/upload", {
    headers: { origin: "http://localhost:3100" },
  });
  expect(upload.status()).toBe(401);
  const hook = await request.post("/api/stripe/webhook", {
    data: { type: "checkout.session.completed" },
  });
  expect(hook.status()).toBe(400);
  const cron = await request.get("/api/cron");
  expect(cron.status()).toBe(401);
  const csrf = await request.post("/api/checkout", {
    headers: { origin: "https://example.invalid" },
    data: {},
  });
  expect(csrf.status()).toBe(403);
  const signup = await request.post("/api/auth/sign-up/email", {
    headers: { origin: "http://localhost:3100" },
    data: {
      name: "Unauthorized",
      email: "forged@example.test",
      password: "this-password-must-not-register",
    },
  });
  expect(signup.ok()).toBe(false);
});

test("paid order shipping, membership application review and cancellation request persist", async ({
  page,
}) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Database not configured");
  const fixture = `flow-${randomUUID()}`;
  const product = await client!.product.create({
    data: {
      slug: fixture,
      name: "Browser flow fixture",
      description: "Temporary test fixture",
      price: 1000,
      taxRateBps: 0,
      taxLabel: "Test only",
      imageUrls: ["/images/beispiel.png"],
      variants: { create: { name: "M", sku: fixture, stock: 5 } },
    },
    include: { variants: true },
  });
  const orderIds: string[] = [];
  const make = async (member: boolean) => {
    const id = `${fixture}-${member ? "member" : "parcel"}`;
    orderIds.push(id);
    return client!.order.create({
      data: {
        id,
        number: id,
        checkoutKey: randomUUID(),
        requestHash: fixture,
        email: "test@example.test",
        name: "Browser Test",
        billingAddress: {
          name: "Browser Test",
          street: "Teststraße 1",
          postalCode: "12345",
          city: "Testort",
          country: "DE",
        },
        deliveryMethod: member ? "none" : "shipping",
        payment: "PAID",
        fulfillment: member ? "NOT_REQUIRED" : "OPEN",
        subtotal: 1000,
        shipping: 0,
        total: 1000,
        tax: 0,
        paidAt: new Date(),
        stripeParams: {},
        checkoutExpiresAt: new Date(),
        consentAt: new Date(),
        termsSnapshot: {},
        items: {
          create: {
            productId: product.id,
            variantId: product.variants[0].id,
            name: "Browser flow fixture",
            variantName: "M",
            kind: member ? "MEMBERSHIP" : "PHYSICAL",
            quantity: 1,
            unitPrice: 1000,
            taxRateBps: 0,
            taxLabel: "Test only",
            image: "/images/beispiel.png",
            trackStock: false,
          },
        },
        ...(member
          ? {
              membership: {
                create: {
                  productId: product.id,
                  name: "Browser Test",
                  email: "test@example.test",
                  billingStatus: "PAID",
                  contribution: 1000,
                  recurring: false,
                  interval: "year",
                  intervalCount: 1,
                  termMonths: 12,
                  terms: "Test membership terms only",
                  renewalInfo: "Test renewal",
                  cancellationInfo: "Test termination",
                  admissionPolicy: "manual",
                },
              },
            }
          : {}),
      },
      include: { membership: true },
    });
  };
  try {
    const physical = await make(false);
    const application = await make(true);
    const token = `${application.id}.${createHmac("sha256", "playwright-only-order-secret-at-least-32-characters").update(`order:${application.id}`).digest("base64url")}`;
    await page.goto(`/mitgliedschaft/${token}`);
    await expect(page.getByText("Dein Antrag wird geprüft.")).toBeVisible();
    await page
      .getByRole("checkbox", { name: "Ich möchte die Beendigung" })
      .check();
    await page.getByRole("button", { name: "Beendigung anfragen" }).click();
    await expect(page.getByText(/Deine Anfrage vom/)).toBeVisible();
    await page.goto("/admin/login");
    await page.getByLabel("E-Mail-Adresse").fill(testEmail);
    await page.getByLabel("Passwort").fill(testPassword);
    await page.getByRole("button", { name: "Sicher anmelden" }).click();
    await expect(
      page.getByRole("heading", { name: "Schön, dass du da bist." }),
    ).toBeVisible();
    await page.goto(`/admin/produkte/${product.id}`);
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .getByRole("button", { name: "Produkt löschen", exact: true })
      .click();
    await expect(
      page.getByRole("alert").filter({
        hasText: "mit Bestellungen oder Mitgliedschaften verknüpft",
      }),
    ).toBeVisible();
    expect(await client!.product.count({ where: { id: product.id } })).toBe(1);
    expect(
      await client!.orderItem.count({ where: { productId: product.id } }),
    ).toBe(2);
    expect(
      await client!.membership.count({ where: { productId: product.id } }),
    ).toBe(1);
    await page.goto(`/admin/bestellungen/${physical.id}`);
    await page.getByLabel("Versanddienst").fill("Testversand");
    await page.getByLabel("Sendungsnummer").fill("TEST123");
    await page
      .getByRole("button", { name: "Als versendet markieren", exact: true })
      .click();
    await expect
      .poll(
        async () =>
          (
            await client!.order.findUniqueOrThrow({
              where: { id: physical.id },
            })
          ).fulfillment,
      )
      .toBe("SHIPPED");
    await page.goto(`/admin/mitglieder/${application.membership!.id}`);
    await page.getByLabel("Aufnahmestatus").selectOption("APPROVED");
    await page.getByRole("button", { name: "Änderungen speichern" }).click();
    await expect
      .poll(
        async () =>
          (
            await client!.membership.findUniqueOrThrow({
              where: { id: application.membership!.id },
            })
          ).admission,
      )
      .toBe("APPROVED");
    await page.getByLabel("Aufnahmestatus").selectOption("ENDED");
    await page.getByLabel("Wirksames Beendigungsdatum").fill("2026-11-01");
    await page.getByRole("button", { name: "Änderungen speichern" }).click();
    await expect
      .poll(
        async () =>
          (
            await client!.membership.findUniqueOrThrow({
              where: { id: application.membership!.id },
            })
          ).admission,
      )
      .toBe("ENDED");
    expect(
      await client!.outboxEmail.count({
        where: {
          OR: [
            { key: `${physical.id}:shipped` },
            { key: { contains: application.membership!.id } },
          ],
        },
      }),
    ).toBeGreaterThanOrEqual(4);
  } finally {
    const memberships = await client!.membership.findMany({
      where: { orderId: { in: orderIds } },
      select: { id: true },
    });
    const entities = [...orderIds, product.id, ...memberships.map((m) => m.id)];
    await client!.auditLog.deleteMany({
      where: { entityId: { in: entities } },
    });
    await client!.outboxEmail.deleteMany({
      where: {
        OR: [
          { key: { contains: fixture } },
          ...memberships.map((m) => ({ key: { contains: m.id } })),
        ],
      },
    });
    await client!.membership.deleteMany({
      where: { orderId: { in: orderIds } },
    });
    await client!.order.deleteMany({ where: { id: { in: orderIds } } });
    await client!.variant.deleteMany({ where: { productId: product.id } });
    await client!.product.delete({ where: { id: product.id } });
  }
});
