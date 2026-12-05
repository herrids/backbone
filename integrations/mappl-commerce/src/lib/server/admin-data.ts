import type { Order, OrderItem } from "@/generated/prisma/client";
import type {
  Order as ViewOrder,
  OrderStatus,
  PaymentStatus,
} from "@/components/admin/types";
import type { Address } from "@/lib/commerce/types";
export function toViewOrder(o: Order & { items: OrderItem[] }): ViewOrder {
  const address = (o.shippingAddress || o.billingAddress) as Address;
  return {
    id: o.id,
    number: o.number,
    createdAt: o.createdAt.toISOString(),
    customer: {
      name: o.name,
      email: o.email,
      address: [
        address.name,
        address.street,
        `${address.postalCode} ${address.city}`,
        "Deutschland",
      ],
    },
    payment: o.payment.toLowerCase() as PaymentStatus,
    status: o.fulfillment.toLowerCase() as OrderStatus,
    shipping: o.shipping,
    items: o.items.map((i) => ({
      id: i.id,
      name: i.name,
      variant: i.variantName,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
  };
}
