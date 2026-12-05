export type InventoryItem = {
  id: string;
  name: string;
  variant: string;
  sku: string;
  stock: number;
  reserved: number;
  lowStockThreshold: number;
};

export type OrderStatus = "open" | "shipped" | "cancelled" | "collected" | "not_required";
export type PaymentStatus = "paid" | "pending" | "refunded" | "failed" | "expired" | "partially_refunded";

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  customer: { name: string; email: string; address: string[] };
  status: OrderStatus;
  payment: PaymentStatus;
  items: {
    id: string;
    name: string;
    variant: string;
    quantity: number;
    unitPrice: number;
  }[];
  shipping: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  city: string;
  orders: number;
  totalSpent: number;
};

export function orderTotal(order: Order) {
  return order.items.reduce(
    (total, item) => total + item.quantity * item.unitPrice,
    order.shipping,
  );
}
