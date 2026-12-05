"use client";
import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  useState,
} from "react";
import type { CartLine, CatalogProduct } from "@/lib/commerce/types";
import { ShopError } from "@/lib/commerce/rules";
const KEY = "commerce:cart:v1";
const LEGACY_KEY = "cider-social-club:cart:v1";
let snapshot: CartLine[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const empty: CartLine[] = [];
function readStored() {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY) ?? "[]");
    snapshot = Array.isArray(raw)
      ? raw
          .filter(
            (l): l is CartLine =>
              !!l &&
              typeof l.variantId === "string" &&
              Number.isInteger(l.quantity) &&
              l.quantity > 0 &&
              l.quantity <= 20,
          )
          .slice(0, 20)
      : [];
  } catch {
    snapshot = [];
  }
  emit();
}
function persist(lines: CartLine[]) {
  snapshot = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* The current tab still retains its cart. */
  }
  emit();
}
type CartContextValue = {
  lines: CartLine[];
  hydrated: boolean;
  products: CatalogProduct[];
  notice: string;
  add: (variantId: string, quantity: number) => void;
  update: (variantId: string, quantity: number) => void;
  clearPurchased: (lines: CartLine[]) => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({
  children,
  products,
}: {
  children: React.ReactNode;
  products: CatalogProduct[];
}) {
  const lines = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => empty,
  );
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    readStored();
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) readStored();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function add(variantId: string, quantity: number) {
    const product = products.find((p) =>
      p.variants.some((v) => v.id === variantId),
    );
    if (!product || product.kind === "MEMBERSHIP")
      throw new ShopError(
        "Mitgliedschaften bitte über die Mitgliedschaftsseite abschließen.",
      );
    const variant = product.variants.find((v) => v.id === variantId)!;
    const current =
      snapshot.find((l) => l.variantId === variantId)?.quantity || 0;
    const max = product.trackStock
      ? Math.min(20, variant.stock - variant.reserved)
      : 20;
    if (current + quantity > max)
      throw new ShopError("Die gewünschte Menge ist nicht verfügbar.");
    persist([
      ...snapshot.filter((l) => l.variantId !== variantId),
      { variantId, quantity: current + quantity },
    ]);
    setNotice(`${product.name} ist im Warenkorb.`);
  }
  function update(variantId: string, quantity: number) {
    persist(
      quantity <= 0
        ? snapshot.filter((l) => l.variantId !== variantId)
        : snapshot.map((l) =>
            l.variantId === variantId
              ? { ...l, quantity: Math.min(20, quantity) }
              : l,
          ),
    );
  }
  function clearPurchased(purchased: CartLine[]) {
    persist(
      snapshot.flatMap((l) => {
        const qty =
          l.quantity -
          (purchased.find((p) => p.variantId === l.variantId)?.quantity || 0);
        return qty > 0 ? [{ ...l, quantity: qty }] : [];
      }),
    );
  }
  return (
    <CartContext.Provider
      value={{ lines, hydrated, products, notice, add, update, clearPurchased }}
    >
      {children}
      <div
        role="status"
        className={notice ? "cart-toast" : "sr-only"}
        onAnimationEnd={() => setNotice("")}
      >
        {notice}
      </div>
    </CartContext.Provider>
  );
}
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("CartProvider fehlt.");
  return ctx;
}
