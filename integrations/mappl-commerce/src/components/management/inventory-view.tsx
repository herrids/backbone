"use client";
import { useRouter } from "next/navigation";
import { InventoryTable } from "@/components/admin/inventory-table";
import { saveStock } from "@/lib/server/admin-actions";
import type { InventoryItem } from "@/components/admin/types";
export function InventoryView({ items }: { items: InventoryItem[] }) {
  const router = useRouter();
  return (
    <InventoryTable
      items={items}
      onStockChange={async (id, stock) => {
        const result = await saveStock(id, stock);
        if (result.error) throw new Error(result.error);
        router.refresh();
      }}
    />
  );
}
