"use client";
import { useRouter } from "next/navigation";
import { OrdersTable } from "@/components/admin/orders-table";
import type { Order } from "@/components/admin/types";
export function OrdersView({ orders }: { orders: Order[] }) {
  const router = useRouter();
  return (
    <OrdersTable
      orders={orders}
      onSelect={(o) => router.push(`/admin/bestellungen/${o.id}`)}
    />
  );
}
