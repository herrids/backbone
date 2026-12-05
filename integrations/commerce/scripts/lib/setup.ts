import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { refreshCommerceContent } from "./refresh-content";
import type { Prisma } from "../../src/generated/prisma/client";
import {
  demoProducts,
  demoMembership,
  defaultPages,
  defaultSettings,
  legalTitles,
  defaultLegal,
} from "../../src/lib/commerce/defaults";

const seedKey = "system:initial-data:v1";

// All setup entrypoints share this transaction lock, including parallel builds.
export async function lockSetup(tx: Prisma.TransactionClient) {
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(1730187201)::text`;
}

export async function seedInitialData(tx: Prisma.TransactionClient) {
  if (await tx.content.findUnique({ where: { key: seedKey } })) {
    await refreshCommerceContent(tx);
    return "existing";
  }

  // Older installations have no marker. Treat their catalog as intentional,
  // including products deleted or renamed since the original seed.
  const existing =
    (await tx.product.count()) > 0 ||
    (await tx.content.count({
      where: {
        OR: [
          { key: "settings" },
          { key: { startsWith: "page:" } },
          { key: { startsWith: "legal:" } },
        ],
      },
    })) > 0;

  if (!existing) {
    for (const source of [...demoProducts, demoMembership]) {
      const { variants, ...product } = source;
      await tx.product.create({
        data: { ...product, variants: { create: variants } },
      });
    }
  }
  for (const [key, value] of Object.entries(defaultPages))
    await tx.content.upsert({
      where: { key: `page:${key}` },
      update: {},
      create: { key: `page:${key}`, value },
    });
  await tx.content.upsert({
    where: { key: "settings" },
    update: {},
    create: { key: "settings", value: defaultSettings },
  });
  for (const slug of Object.keys(legalTitles))
    await tx.content.upsert({
      where: { key: `legal:${slug}` },
      update: {},
      create: { key: `legal:${slug}`, value: defaultLegal(slug) },
    });
  await tx.content.create({
    data: { key: seedKey, value: { initialized: true } },
  });
  await refreshCommerceContent(tx);
  return existing ? "adopted" : "created";
}

export async function setupAdmin(
  tx: Prisma.TransactionClient,
  env: Record<string, string | undefined>,
  options: { initialOnly?: boolean; resetPassword?: boolean } = {},
) {
  if (
    options.initialOnly &&
    (await tx.user.findFirst({
      where: {
        role: "admin",
        accounts: {
          some: { providerId: "credential", password: { not: null } },
        },
      },
    }))
  )
    return "existing";

  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("Für die Admin-Einrichtung ADMIN_EMAIL setzen.");

  const user = await tx.user.findUnique({
    where: { email },
    include: { accounts: { where: { providerId: "credential" } } },
  });
  if (user && user.role !== "admin")
    throw new Error("Diese E-Mail gehört bereits zu einem anderen Benutzer.");
  if (!options.resetPassword && user?.accounts.some((a) => a.password))
    return "existing";
  if (options.resetPassword && !user)
    throw new Error(
      "Kein Admin für diese E-Mail vorhanden. Zuerst admin:setup ausführen.",
    );

  const password = env.ADMIN_PASSWORD;
  if (!password || password.length < 12)
    throw new Error(
      "Für die Admin-Einrichtung ADMIN_PASSWORD mit mindestens 12 Zeichen setzen.",
    );
  const hash = await hashPassword(password);
  const admin =
    user ||
    (await tx.user.create({
      data: {
        id: randomUUID(),
        email,
        name: env.ADMIN_NAME || "Commerce-Verwaltung",
        role: "admin",
        emailVerified: true,
      },
    }));
  await tx.account.upsert({
    where: {
      providerId_accountId: { providerId: "credential", accountId: admin.id },
    },
    create: {
      id: randomUUID(),
      userId: admin.id,
      accountId: admin.id,
      providerId: "credential",
      password: hash,
    },
    update: { password: hash },
  });
  if (options.resetPassword) {
    await tx.session.deleteMany({ where: { userId: admin.id } });
    return "reset";
  }
  return "created";
}
