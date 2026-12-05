import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { verifyPassword } from "better-auth/crypto";
import { PrismaClient, type Prisma } from "../../src/generated/prisma/client";
import {
  lockSetup,
  seedInitialData,
  setupAdmin,
} from "../../scripts/lib/setup";
import {
  defaultSettings,
  defaultPages,
  demoProducts,
  demoMembership,
} from "../../src/lib/commerce/defaults";
import previous from "../../scripts/lib/mappl-content-v1.json";

const url = process.env.TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith("_test"))
  throw new Error(
    "TEST_DATABASE_URL must point to an isolated database ending in _test.",
  );

const adminEnv = {
  ADMIN_EMAIL: "bootstrap@example.test",
  ADMIN_PASSWORD: "initial-test-password",
};

// Each scenario gets its own schema, with real migrations and no shared fixtures.
async function fixture(work: (client: PrismaClient) => Promise<void>) {
  const schema = `deploy_${randomUUID().replaceAll("-", "")}`;
  const pool = new Pool({ connectionString: url });
  const client = new PrismaClient({
    adapter: new PrismaPg(
      { connectionString: url, options: `-c search_path=${schema}` },
      { schema },
    ),
  });
  const connection = await pool.connect();
  try {
    await connection.query(`CREATE SCHEMA "${schema}"`);
    await connection.query(`SET search_path TO "${schema}"`);
    const migrations = new URL("../../prisma/migrations/", import.meta.url);
    for (const name of (await readdir(migrations))
      .filter((n) => /^\d/.test(n))
      .sort())
      await connection.query(
        await readFile(new URL(`${name}/migration.sql`, migrations), "utf8"),
      );
    await work(client);
  } finally {
    await client.$disconnect();
    await connection.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    connection.release();
    await pool.end();
  }
}

function setup(
  client: PrismaClient,
  work: (tx: Prisma.TransactionClient) => Promise<unknown> = async (tx) => {
    await setupAdmin(tx, adminEnv, { initialOnly: true });
    await seedInitialData(tx);
  },
) {
  return client.$transaction(
    async (tx) => {
      await lockSetup(tx);
      return work(tx);
    },
    { timeout: 30_000 },
  );
}

test("fresh and concurrent deployments initialize one catalog and one admin", async () => {
  await fixture(async (client) => {
    await Promise.all([setup(client), setup(client)]);
    assert.equal(await client.user.count(), 1);
    assert.equal(await client.account.count(), 1);
    assert.equal(await client.product.count(), demoProducts.length + 1);
    const account = await client.account.findFirstOrThrow();
    assert.ok(
      await verifyPassword({
        hash: account.password!,
        password: adminEnv.ADMIN_PASSWORD,
      }),
    );
    const settings = await client.content.findUniqueOrThrow({
      where: { key: "settings" },
    });
    assert.equal(
      (settings.value as { shopEnabled: boolean }).shopEnabled,
      false,
    );
  });
});

test("redeploys preserve edited content, deleted products, password and sessions without setup secrets", async () => {
  await fixture(async (client) => {
    await setup(client);
    const admin = await client.user.findFirstOrThrow();
    const account = await client.account.findFirstOrThrow();
    await client.session.create({
      data: {
        id: "keep-session",
        userId: admin.id,
        token: "keep-token",
        expiresAt: new Date(Date.now() + 86_400_000),
      },
    });
    const customSettings = {
      ...defaultSettings,
      shopEnabled: true,
      operatorName: "Unser Verein",
    };
    await client.content.update({
      where: { key: "settings" },
      data: { value: customSettings },
    });
    await client.content.update({
      where: { key: "page:home" },
      data: { value: { title: "Unser eigener Text" } },
    });
    await client.variant.deleteMany();
    await client.product.deleteMany();
    await setup(client, async (tx) => {
      assert.equal(await setupAdmin(tx, {}, { initialOnly: true }), "existing");
      assert.equal(await seedInitialData(tx), "existing");
      // Leaving old bootstrap credentials configured also must not reset access.
      assert.equal(
        await setupAdmin(tx, {
          ...adminEnv,
          ADMIN_PASSWORD: "changed-build-password",
        }),
        "existing",
      );
    });
    assert.equal(await client.product.count(), 0);
    assert.equal(await client.session.count(), 1);
    assert.deepEqual(await client.account.findFirstOrThrow(), account);
    assert.deepEqual(
      (await client.content.findUniqueOrThrow({ where: { key: "settings" } }))
        .value,
      customSettings,
    );
    assert.deepEqual(
      (await client.content.findUniqueOrThrow({ where: { key: "page:home" } }))
        .value,
      { title: "Unser eigener Text" },
    );
  });
});

test("legacy installations are adopted without recreating deleted demo products", async () => {
  await fixture(async (client) => {
    await client.content.create({
      data: { key: "page:home", value: { title: "Bestehende Seite" } },
    });
    assert.equal(await setup(client, seedInitialData), "adopted");
    assert.equal(await client.product.count(), 0);
    assert.deepEqual(
      (await client.content.findUniqueOrThrow({ where: { key: "page:home" } }))
        .value,
      { title: "Bestehende Seite" },
    );
    assert.equal(await setup(client, seedInitialData), "existing");
  });
});

test("Mappl content refresh updates original seed fields and preserves custom copy and commerce data", async () => {
  await fixture(async (client) => {
    await client.content.create({
      data: { key: "system:initial-data:v1", value: { initialized: true } },
    });
    for (const [key, value] of Object.entries(previous.pages))
      await client.content.create({
        data: {
          key: `page:${key}`,
          value:
            key === "home" ? { ...value, title: "Unser eigener Titel" } : value,
        },
      });
    await client.content.create({
      data: {
        key: "settings",
        value: {
          ...previous.settings,
          contactEmail: "custom@example.test",
          shopEnabled: true,
        },
      },
    });
    for (const product of [demoProducts[0], demoMembership]) {
      const { variants, ...data } = product;
      const old = previous.products.find((p) => p.id === data.id)!;
      await client.product.create({
        data: {
          ...data,
          ...old,
          price: 1234,
          variants: {
            create: variants.map((v) => ({
              ...v,
              name:
                product.kind === "MEMBERSHIP" ? "Fördermitgliedschaft" : v.name,
              stock: 7,
              reserved: 2,
            })),
          },
        },
      });
    }
    await client.product.update({
      where: { id: demoProducts[0].id },
      data: { description: "Unsere eigene Produktbeschreibung" },
    });

    assert.equal(await setup(client, seedInitialData), "existing");
    const home = await client.content.findUniqueOrThrow({
      where: { key: "page:home" },
    });
    assert.deepEqual(home.value, {
      ...defaultPages.home,
      title: "Unser eigener Titel",
    });
    assert.deepEqual(
      (await client.content.findUniqueOrThrow({ where: { key: "page:about" } }))
        .value,
      defaultPages.about,
    );
    assert.deepEqual(
      (await client.content.findUniqueOrThrow({ where: { key: "settings" } }))
        .value,
      {
        ...defaultSettings,
        contactEmail: "custom@example.test",
        shopEnabled: true,
      },
    );
    const membership = await client.product.findUniqueOrThrow({
      where: { id: demoMembership.id },
    });
    assert.equal(membership.name, demoMembership.name);
    assert.equal(membership.description, demoMembership.description);
    assert.deepEqual(membership.benefits, demoMembership.benefits);
    assert.equal(membership.price, 1234);
    const shirt = await client.product.findUniqueOrThrow({
      where: { id: demoProducts[0].id },
    });
    assert.equal(shirt.description, "Unsere eigene Produktbeschreibung");
    assert.equal(await client.product.count(), 2);
    const variant = await client.variant.findUniqueOrThrow({
      where: { id: "demo-membership-0" },
    });
    assert.equal(variant.name, "Cider Social Club");
    assert.equal(variant.stock, 7);
    assert.equal(variant.reserved, 2);

    const contentAfter = await client.content.findMany({
      orderBy: { key: "asc" },
    });
    await setup(client, seedInitialData);
    assert.deepEqual(
      await client.content.findMany({ orderBy: { key: "asc" } }),
      contentAfter,
    );
  });
});

test("missing bootstrap credentials fail without committing partial initialization", async () => {
  await fixture(async (client) => {
    await assert.rejects(
      setup(client, async (tx) => {
        await seedInitialData(tx);
        await setupAdmin(tx, {}, { initialOnly: true });
      }),
      /ADMIN_EMAIL/,
    );
    assert.equal(await client.product.count(), 0);
    assert.equal(await client.content.count(), 0);
    await assert.rejects(
      setup(client, (tx) =>
        setupAdmin(tx, { ...adminEnv, ADMIN_PASSWORD: "short" }),
      ),
      /12 Zeichen/,
    );
    assert.equal(await client.user.count(), 0);
  });
});

test("only explicit password reset replaces credentials and revokes sessions", async () => {
  await fixture(async (client) => {
    await setup(client);
    const admin = await client.user.findFirstOrThrow();
    await client.session.create({
      data: {
        id: "revoke-session",
        userId: admin.id,
        token: "revoke-token",
        expiresAt: new Date(Date.now() + 86_400_000),
      },
    });
    const newPassword = "explicitly-reset-password";
    assert.equal(
      await setup(client, (tx) =>
        setupAdmin(
          tx,
          { ...adminEnv, ADMIN_PASSWORD: newPassword },
          { resetPassword: true },
        ),
      ),
      "reset",
    );
    assert.equal(await client.session.count(), 0);
    const account = await client.account.findFirstOrThrow();
    assert.ok(
      await verifyPassword({ hash: account.password!, password: newPassword }),
    );
    assert.equal(
      await verifyPassword({
        hash: account.password!,
        password: adminEnv.ADMIN_PASSWORD,
      }),
      false,
    );
    await assert.rejects(
      setup(client, (tx) =>
        setupAdmin(
          tx,
          { ...adminEnv, ADMIN_EMAIL: "missing@example.test" },
          { resetPassword: true },
        ),
      ),
      /Kein Admin/,
    );
    assert.equal(await client.user.count(), 1);
  });
});
