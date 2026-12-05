import { createHash } from "node:crypto";
import type { Prisma } from "../../src/generated/prisma/client";
import {
  defaultPages,
  defaultSettings,
  demoProducts,
  demoMembership,
  defaultLegal,
} from "../../src/lib/commerce/defaults";
import previous from "./legacy-seed-fingerprints.json";

const revisionKey = "system:commerce-content:v1";

function fingerprint(value: unknown) {
  // JSONB can reorder object keys, including objects inside a gallery or FAQ.
  const sorted = JSON.stringify(value, (_, item) =>
    item && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(
          Object.keys(item)
            .sort()
            .map((key) => [key, item[key]]),
        )
      : item,
  );
  return createHash("sha256").update(sorted).digest("hex");
}

function patchFor<T extends object>(
  current: Record<string, unknown>,
  after: T,
  before: Record<string, string[]>,
) {
  return Object.fromEntries(
    Object.entries(after).filter(([key, value]) => {
      const known = before[key];
      return (
        known?.length &&
        current[key] !== undefined &&
        fingerprint(current[key]) !== fingerprint(value) &&
        known.includes(fingerprint(current[key]))
      );
    }),
  ) as Partial<T>;
}

export async function refreshCommerceContent(tx: Prisma.TransactionClient) {
  if (await tx.content.findUnique({ where: { key: revisionKey } })) return;

  const replacements = [
    ...Object.entries(defaultPages).map(([key, value]) => ({
      key: `page:${key}`,
      after: value,
      before:
        previous.content[
          `page:${key}` as "page:home" | "page:about" | "page:membership"
        ],
    })),
    {
      key: "settings",
      after: defaultSettings,
      before: previous.content.settings,
    },
    {
      key: "legal:impressum",
      after: defaultLegal("impressum"),
      before: previous.content["legal:impressum"],
    },
  ];

  for (const { key, after, before } of replacements) {
    const row = await tx.content.findUnique({ where: { key } });
    if (
      !row?.value ||
      typeof row.value !== "object" ||
      Array.isArray(row.value) ||
      !before
    )
      continue;
    if (
      key === "settings" &&
      (row.value.legalApproved || row.value.shopEnabled)
    )
      continue;
    if (key === "legal:impressum" && (row.value.approved || row.value.version))
      continue;

    const patch = patchFor(row.value, after, before);
    if (Object.keys(patch).length) {
      await tx.content.update({
        where: { key },
        data: { value: { ...row.value, ...patch } as Prisma.InputJsonObject },
      });
    }
  }

  for (const { id, variants, ...product } of [
    ...demoProducts,
    demoMembership,
  ]) {
    const before = previous.products[id as keyof typeof previous.products];
    const current = before && (await tx.product.findUnique({ where: { id } }));
    if (!current?.demo) continue;
    // Keep product and variant IDs, slugs, prices, stock and editable commercial data.
    const patch = patchFor(current, product, before);
    if (Object.keys(patch).length)
      await tx.product.update({ where: { id }, data: patch });

    for (const { id: variantId, name } of variants) {
      const known =
        previous.variants[variantId as keyof typeof previous.variants];
      if (!known) continue;
      const variant = await tx.variant.findUnique({ where: { id: variantId } });
      if (
        variant?.productId === id &&
        Object.keys(patchFor(variant, { name }, known)).length
      ) {
        await tx.variant.update({ where: { id: variantId }, data: { name } });
      }
    }
  }

  await tx.content.create({
    data: { key: revisionKey, value: { applied: true } },
  });
}
