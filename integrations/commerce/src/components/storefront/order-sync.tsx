"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./cart-provider";
import type { CartLine } from "@/lib/commerce/types";
export function OrderSync({
  orderId,
  paid,
  pending,
  lines,
}: {
  orderId: string;
  paid: boolean;
  pending: boolean;
  lines: CartLine[];
}) {
  const router = useRouter();
  const { clearPurchased, hydrated } = useCart();
  const done = useRef(false);
  useEffect(() => {
    if (!paid || !hydrated || done.current) return;
    done.current = true;
    const key = `cider-order-cleared:${orderId}`;
    try {
      if (localStorage.getItem(key)) return;
      clearPurchased(lines);
      localStorage.setItem(key, "1");
    } catch {
      clearPurchased(lines);
    }
  }, [paid, hydrated, orderId, lines, clearPurchased]);
  useEffect(() => {
    if (!pending) return;
    let count = 0;
    const timer = setInterval(() => {
      if (count++ < 20) router.refresh();
      else clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [pending, router]);
  return null;
}
