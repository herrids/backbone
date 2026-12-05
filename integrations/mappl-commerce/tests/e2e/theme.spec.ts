import { test, expect } from "@playwright/test";

test("system theme follows device changes and can be restored", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const theme = page.getByRole("radiogroup", { name: "Farbschema" });
  await expect(page.locator(".club-header .theme-switcher")).toHaveCount(0);
  await expect(
    page
      .locator(".club-footer")
      .getByRole("radiogroup", { name: "Farbschema" }),
  ).toBeAttached();
  await expect(
    theme.getByRole("radio", { name: "System", exact: true }),
  ).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(24, 29, 22)",
  );

  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await theme.getByRole("radio", { name: "Dunkel", exact: true }).check();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await theme.getByRole("radio", { name: "Hell", exact: true }).check();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await theme.getByRole("radio", { name: "System", exact: true }).check();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  expect(errors).toEqual([]);
});

test("saved theme persists across reloads, navigation and app areas", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("radio", { name: "Dunkel", exact: true }).check();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(
    page.getByRole("radio", { name: "Dunkel", exact: true }),
  ).toBeChecked();
  await page
    .getByRole("contentinfo")
    .locator(".club-footer-meta")
    .screenshot({ path: `test-results/theme-footer-${info.project.name}.png` });
  await page
    .getByRole("banner")
    .screenshot({ path: `test-results/theme-header-${info.project.name}.png` });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await page.getByRole("link", { name: /Warenkorb,/ }).click();
  await expect(page).toHaveURL(/\/warenkorb$/);
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await page.goto("/design-system");
  await expect(
    page.locator(".topbar").getByRole("radiogroup", { name: "Farbschema" }),
  ).toBeVisible();
  await page.locator(".topbar").screenshot({
    path: `test-results/theme-design-system-${info.project.name}.png`,
  });
  await expect(
    page.getByRole("radio", { name: "Dunkel", exact: true }),
  ).toBeChecked();
  await page.getByRole("radio", { name: "Hell", exact: true }).check();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);

  await page.goto("/admin/login");
  await page
    .locator(".admin-login-utilities")
    .screenshot({ path: `test-results/theme-login-${info.project.name}.png` });
  await expect(
    page.getByRole("radio", { name: "Hell", exact: true }),
  ).toBeChecked();
  await page.getByRole("radio", { name: "Dunkel", exact: true }).check();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
});

test("saved theme is applied before hydration", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ colorScheme: "light" });
  try {
    const page = await context.newPage();
    // Allow the small bootstrap script, while preventing React from hydrating.
    await page.route("**/*", (route) =>
      route.request().resourceType() === "script"
        ? route.abort()
        : route.continue(),
    );
    await page.addInitScript(() => localStorage.setItem("mappl-theme", "dark"));
    await page.goto(baseURL + "/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(24, 29, 22)",
    );
  } finally {
    await context.close();
  }
});

test("theme switching works when browser storage is blocked", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("Storage blocked");
    };
    Storage.prototype.setItem = () => {
      throw new Error("Storage blocked");
    };
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await page.getByRole("radio", { name: "Hell", exact: true }).check();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await page.getByRole("radio", { name: "Dunkel", exact: true }).check();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  expect(errors).toEqual([]);
});

test("theme preferences stay in sync across tabs", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const other = await context.newPage();
  await other.goto("/admin/login");
  await page.getByRole("radio", { name: "Dunkel", exact: true }).check();
  await expect(
    other.getByRole("radio", { name: "Dunkel", exact: true }),
  ).toBeChecked();
  await expect(other.locator("html")).toHaveClass(/\bdark\b/);
  await other.getByRole("radio", { name: "Hell", exact: true }).check();
  await expect(
    page.getByRole("radio", { name: "Hell", exact: true }),
  ).toBeChecked();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await other.close();
});

test("theme control supports keyboard selection and visible focus", async ({
  page,
}) => {
  await page.goto("/admin/login");
  const system = page.getByRole("radio", { name: "System", exact: true });
  await system.focus();
  await expect(system.locator("..")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("radio", { name: "Dunkel", exact: true }),
  ).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("radio", { name: "Hell", exact: true }),
  ).toBeChecked();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
});

test("design-system theme controls fit phone, tablet and desktop top bars", async ({
  page,
}) => {
  await page.goto("/design-system");
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const breadcrumb = await page.locator(".topbar .breadcrumb").boundingBox();
    const controls = await page.locator(".topbar-right").boundingBox();
    expect(breadcrumb).not.toBeNull();
    expect(controls).not.toBeNull();
    expect(controls!.x).toBeGreaterThanOrEqual(
      breadcrumb!.x + breadcrumb!.width,
    );
    expect(controls!.x + controls!.width).toBeLessThanOrEqual(width);
  }
});
