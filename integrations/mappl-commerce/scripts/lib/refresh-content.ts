import { isDeepStrictEqual } from "node:util";
import type { Prisma } from "../../src/generated/prisma/client";
import {
  defaultPages,
  defaultSettings,
  demoProducts,
  demoMembership,
  defaultLegal,
  legalPlaceholderBody,
} from "../../src/lib/commerce/defaults";
import previous from "./mappl-content-v1.json";

const revisionKey = "system:mappl-content:v2";

// Replace only fields that still match the original seed. Never reset custom
// copy, prices, stock, checkout settings, legal approvals or deleted products.
function unchangedFields(
  current: Record<string, unknown>,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
) {
  return Object.fromEntries(
    Object.entries(after).filter(
      ([key, value]) =>
        isDeepStrictEqual(current[key], before[key]) &&
        !isDeepStrictEqual(current[key], value),
    ),
  );
}

export async function refreshMapplContent(tx: Prisma.TransactionClient) {
  // Also update installations that already received the v2 content refresh.
  // Preserve edited legal texts, version labels and approval decisions.
  const impressum = await tx.content.findUnique({
    where: { key: "legal:impressum" },
  });
  if (
    impressum?.value &&
    typeof impressum.value === "object" &&
    !Array.isArray(impressum.value) &&
    impressum.value.body === legalPlaceholderBody &&
    impressum.value.approved === false &&
    impressum.value.version === ""
  ) {
    await tx.content.update({
      where: { key: "legal:impressum" },
      data: {
        value: { ...impressum.value, body: defaultLegal("impressum").body },
      },
    });
  }
  if (await tx.content.findUnique({ where: { key: revisionKey } })) return;

  const replacements = [
    ...Object.entries(defaultPages).map(([key, value]) => ({
      key: `page:${key}`,
      before: previous.pages[key as keyof typeof previous.pages],
      after: value,
    })),
    { key: "settings", before: previous.settings, after: defaultSettings },
  ];
  for (const { key, before, after } of replacements) {
    const row = await tx.content.findUnique({ where: { key } });
    if (
      !row?.value ||
      typeof row.value !== "object" ||
      Array.isArray(row.value)
    )
      continue;
    const patch = unchangedFields(row.value, before, after);
    if (Object.keys(patch).length)
      await tx.content.update({
        where: { key },
        data: { value: { ...row.value, ...patch } as Prisma.InputJsonObject },
      });
  }

  for (const after of [...demoProducts, demoMembership]) {
    const before = previous.products.find((p) => p.id === after.id);
    if (!before) continue;
    const current = await tx.product.findUnique({ where: { id: after.id } });
    if (!current) continue;
    const patch = unchangedFields(
      current,
      before,
      Object.fromEntries(
        Object.keys(before).map((key) => [
          key,
          after[key as keyof typeof after],
        ]),
      ),
    );
    if (Object.keys(patch).length)
      await tx.product.update({ where: { id: after.id }, data: patch });
  }
  await tx.variant.updateMany({
    where: {
      id: "demo-membership-0",
      productId: "demo-membership",
      name: "Fördermitgliedschaft",
    },
    data: { name: "Cider Social Club" },
  });
  await tx.content.create({
    data: { key: revisionKey, value: { applied: true } },
  });
}
